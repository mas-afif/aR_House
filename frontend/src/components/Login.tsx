import { useState } from 'react';
import type { FormEvent } from 'react';
import type { FinanceSession } from '../domain/types';
import { financeService } from '../services/financeService';

export function Login({ onLogin, notice }: { notice?: string; onLogin: (session: FinanceSession) => void }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [connection, setConnection] = useState('');
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try { onLogin(await financeService.login(username.trim(), password)); }
    catch (error) { setError(error instanceof Error ? error.message : 'Login gagal.'); }
    finally { setPassword(''); setBusy(false); }
  }

  async function enterDemo() {
    setBusy(true);
    setError('');
    try { onLogin(await financeService.enterDemo()); }
    catch { setError('Data contoh tidak dapat dibuka. Silakan coba lagi.'); }
    finally { setBusy(false); }
  }

  return <section className="login-shell"><div className="login-card">
    <div className="brand-mark">AR</div>
    <div><p className="eyebrow">AR FAMILY</p><h1>Finance Dashboard</h1><p className="muted">Rumah Tangga & AR Studio dalam satu aplikasi.</p></div>
    <form className="stack-lg" onSubmit={submit}>
      <label>Username<input autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} required disabled={busy} /></label>
      <label>Password<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required disabled={busy} /></label>
      <button className="btn primary" disabled={busy}>{busy ? 'Memuat…' : 'Masuk'}</button>
    </form>
    <details className="login-tools"><summary>Mode contoh & pemeriksaan koneksi</summary>
    <button className="btn ghost" type="button" disabled={busy} onClick={async () => {
      setBusy(true); setError(''); setConnection('Memeriksa koneksi…');
      try { await financeService.checkConnection(); setConnection('Koneksi Apps Script siap. Silakan masuk menggunakan akunmu.'); }
      catch (error) { setConnection(''); setError(error instanceof Error ? error.message : 'Koneksi gagal.'); }
      finally { setBusy(false); }
    }}>Periksa koneksi</button>
    {connection && <p role="status">{connection}</p>}
    {notice && <p className="login-error" role="alert">{notice}</p>}
    {error && <p className="login-error" role="alert">{error}</p>}
    <button className="btn ghost" type="button" onClick={enterDemo} disabled={busy}>{busy ? 'Memuat…' : 'Masuk dengan data contoh'}</button>
    </details><p className="tiny muted">Sesi berakhir setelah halaman dimuat ulang atau Anda menekan Keluar.</p>
  </div></section>;
}
