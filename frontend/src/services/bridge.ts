import { backendError } from './sessionErrors.ts';

export function isAppsScriptOrigin(origin: string): boolean {
  try {
    const url = new URL(origin);
    return url.protocol === 'https:' && (url.hostname === 'script.google.com' || url.hostname === 'script.googleusercontent.com' || /^[a-z0-9-]+-script\.googleusercontent\.com$/.test(url.hostname));
  } catch { return false; }
}

function belongsToFrame(source: MessageEventSource | null, frame: HTMLIFrameElement): boolean {
  // HtmlService menjalankan respons di iframe sandbox di dalam iframe utama.
  try {
    let current = source as Window | null;
    for (let depth = 0; current && depth < 8; depth++) {
      if (current === frame.contentWindow) return true;
      const parent = current.parent;
      if (!parent || parent === current || current === window) return false;
      current = parent;
    }
  } catch { return false; }
  return false;
}

export async function bridgeRequest(url: string, action: string, token: string, data: Record<string, unknown> = {}): Promise<unknown> {
  const endpoint = new URL(url);
  if (endpoint.protocol === 'https:' && endpoint.hostname.endsWith('.supabase.co') && endpoint.pathname.startsWith('/functions/v1/')) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);
    try {
      const res = await fetch(endpoint.href, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, token, data }),
        signal: controller.signal,
      });
      const packet = await res.json() as { ok?: boolean; data?: unknown; error?: string };
      if (!packet?.ok) throw backendError(packet?.error || 'API error');
      return packet.data;
    } finally {
      clearTimeout(timer);
    }
  }
  if (endpoint.origin !== 'https://script.google.com' || !/^\/macros\/s\/[^/]+\/exec$/.test(endpoint.pathname)) return Promise.reject(new Error('URL Apps Script tidak valid.'));
  return new Promise((resolve, reject) => {
    const requestId = crypto.randomUUID();
    const iframe = document.createElement('iframe');
    const form = document.createElement('form');
    const input = document.createElement('input');
    iframe.name = `ar_bridge_${requestId}`; iframe.hidden = true;
    form.hidden = true; form.method = 'POST'; form.action = endpoint.href; form.target = iframe.name;
    input.type = 'hidden'; input.name = 'payload'; input.value = JSON.stringify({ requestId, action, token, data });
    form.append(input);
    function cleanup() {
      clearTimeout(timer); window.removeEventListener('message', receive);
      input.value = ''; setTimeout(() => { iframe.remove(); form.remove(); }, 50);
    }
    function receive(event: MessageEvent) {
      if (!isAppsScriptOrigin(event.origin) || !belongsToFrame(event.source, iframe)) return;
      const packet: unknown = event.data;
      if (!packet || typeof packet !== 'object') return;
      const p = packet as Record<string, unknown>;
      if (p.source !== 'ar-finance-bridge' || p.requestId !== requestId || typeof p.ok !== 'boolean') return;
      cleanup();
      if (p.ok) resolve(p.data);
      else reject(backendError(typeof p.error === 'string' ? p.error : 'Backend mengembalikan kesalahan.'));
    }
    const timer = setTimeout(() => { cleanup(); const error = new Error('Apps Script tidak merespons. Periksa deployment dan GITHUB_ORIGIN di SETTINGS; origin lokal harus diizinkan.'); error.name = 'BridgeTimeoutError'; reject(error); }, 30000);
    window.addEventListener('message', receive);
    document.body.append(iframe, form);
    try { form.submit(); } catch { cleanup(); reject(new Error('Permintaan Apps Script tidak dapat dikirim.')); }
  });
}
