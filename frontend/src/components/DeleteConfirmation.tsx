import { useState } from 'react';

export function DeleteConfirmation({ name, description, live, busy, onCancel, onConfirm }: {
  name: string; description: string; live: boolean; busy: boolean; onCancel: () => void; onConfirm: () => void | Promise<void>;
}) {
  const [error, setError] = useState('');
  return <article className="panel" role="alert" aria-label="Konfirmasi hapus">
    <h3>Hapus {live ? 'data asli' : 'data contoh'} “{name}”?</h3>
    <p>{description}</p>{live && <p>Data akan dihapus dari Spreadsheet. Aplikasi belum menyediakan tombol pemulihan.</p>}
    {error && <p className="login-error">{error}</p>}
    <div className="modal-actions"><button className="btn ghost" disabled={busy} onClick={onCancel}>Batal hapus</button><button className="btn danger" disabled={busy} onClick={async () => {
      if (busy) return; setError('');
      try { await onConfirm(); } catch (error) { setError(error instanceof Error ? error.message : 'Penghapusan gagal.'); }
    }}>{busy ? 'Menghapus…' : 'Ya, hapus'}</button></div>
  </article>;
}
