import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';

export function LegacyModal({ title, eyebrow, onClose, children, busy = false }: { title: string; eyebrow: string; onClose: () => void; children: ReactNode; busy?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { const el = dialog.current; el?.showModal(); return () => el?.close(); }, []);
  return <dialog ref={dialog} className="modal" onCancel={(event) => { event.preventDefault(); if (!busy) onClose(); }}>
    <div className="legacy-modal-head modal-head"><div><p className="eyebrow">{eyebrow}</p><h3>{title}</h3></div><button type="button" className="icon-btn" aria-label="Tutup formulir" disabled={busy} onClick={onClose}>×</button></div>
    {children}
  </dialog>;
}
