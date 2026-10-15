import { useState } from 'react';
import type { BookFilter, Category, FinanceSession } from '../domain/types';
import { saveCategory } from '../domain/categories';
import { LegacyModal } from './LegacyModal';
import { DeleteConfirmation } from './DeleteConfirmation';
import { typeLabels } from '../domain/finance';

export function Categories({ session, onChange, busy = false, onSaveCategory, onDeleteCategory }: { session: FinanceSession; onChange: (session: FinanceSession) => void; busy?: boolean; onSaveCategory?: (category: Category) => Promise<void>; onDeleteCategory?: (id: string) => Promise<void> }) {
  const [draft, setDraft] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [message, setMessage] = useState('');
  const [bookFilter, setBookFilter] = useState<BookFilter>('ALL');
  const [typeFilter, setTypeFilter] = useState<Category['type'] | 'ALL'>('ALL');
  const live = session.mode === 'live';
  const canEdit = !live || session.user.role === 'ADMIN';
  const categories = session.categories.filter((category) => (bookFilter === 'ALL' || category.book === bookFilter) && (typeFilter === 'ALL' || category.type === typeFilter));
  return <fieldset disabled={busy} className="feature-fields">
    <div className="section-toolbar"><div><p className="eyebrow">PENGATURAN KEUANGAN</p><h3>Kelola Kategori</h3><p className="muted small-text">Tambah, ubah, nonaktifkan, hapus, dan tentukan warna kategori untuk chart.</p></div>{canEdit && <button className="btn primary" onClick={() => { setDeleting(null); setDraft({ id: '', book: 'HOUSE', type: 'EXPENSE', name: '', color: '#2563eb', active: true }); }}>+ Kategori</button>}</div>
    {!canEdit && <p className="preview-banner">Akun ini dapat melihat kategori. Perubahan hanya tersedia untuk Admin.</p>}

    {message && <p role="status">{message}</p>}
    {draft && <LegacyModal title={draft.id?'Edit Kategori':'Tambah Kategori'} eyebrow="KATEGORI" busy={busy} onClose={()=>setDraft(null)}><form className="form-grid" onSubmit={async (event) => {
      event.preventDefault();
      if (busy || !canEdit) return;
      try {
        saveCategory(session, draft); // Validasi duplikat dan konsistensi buku/jenis sebelum request.
        if (live && onSaveCategory) { await onSaveCategory(draft); setDraft(null); setMessage('Permintaan kategori selesai. Periksa status sinkronisasi di atas.'); }
        else { onChange(saveCategory(session, { ...draft, id: draft.id || `CAT-${crypto.randomUUID()}` })); setDraft(null); setMessage('Kategori contoh disimpan.'); }
      }
      catch (error) { setMessage(error instanceof Error ? error.message : 'Kategori gagal disimpan.'); }
    }}>
      <label>Buku kategori<select disabled={!!draft.id} value={draft.book} onChange={(event) => setDraft({ ...draft, book: event.target.value as Category['book'], type: event.target.value === 'HOUSE' && draft.type === 'PRIVE' ? 'EXPENSE' : draft.type })}><option value="HOUSE">Rumah Tangga</option><option value="STUDIO">AR Studio</option></select></label>
      <label>Jenis kategori<select disabled={!!draft.id} value={draft.type} onChange={(event) => setDraft({ ...draft, type: event.target.value as Category['type'] })}>{Object.entries(typeLabels).filter(([type]) => type !== 'PRIVE' || draft.book === 'STUDIO').map(([type, label]) => <option key={type} value={type}>{label}</option>)}</select></label>
      <label>Nama kategori<input required value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label>
      <label>Warna kategori<input type="color" value={draft.color} onChange={(event) => setDraft({ ...draft, color: event.target.value })} /></label>
      <label>Kode Warna<input value={draft.color} maxLength={7} pattern="#[0-9A-Fa-f]{6}" onChange={(event)=>setDraft({...draft,color:event.target.value})} /></label>
      <label className="check-label"><input type="checkbox" checked={draft.active} onChange={(event) => setDraft({ ...draft, active: event.target.checked })} />Aktif</label>
      <div className="span-2 modal-actions"><button type="button" className="btn ghost" onClick={() => setDraft(null)}>Batal kategori</button><button className="btn primary">Simpan kategori</button></div>
    </form></LegacyModal>}
    {deleting && canEdit && <DeleteConfirmation name={deleting.name} description="Kategori tidak lagi tersedia untuk transaksi baru. Riwayat transaksi dan tagihan tetap disimpan." live={live} busy={busy} onCancel={() => setDeleting(null)} onConfirm={async () => {
      if (live && onDeleteCategory) { await onDeleteCategory(deleting.id); setMessage('Permintaan hapus selesai. Periksa status sinkronisasi di atas.'); }
      else { onChange({ ...session, categories: session.categories.filter((category) => category.id !== deleting.id) }); setMessage('Kategori contoh dihapus; riwayat tetap tersedia.'); }
      setDeleting(null);
    }} />}

    <article className="panel"><div className="category-toolbar"><div className="segmented">{(['ALL','HOUSE','STUDIO'] as const).map((book)=><button className={`seg-btn ${bookFilter===book?'active':''}`} key={book} onClick={()=>setBookFilter(book)}>{book==='ALL'?'Semua':book==='HOUSE'?'Rumah Tangga':'AR Studio'}</button>)}</div><select className="compact-select" aria-label="Filter jenis kategori" value={typeFilter} onChange={(event)=>setTypeFilter(event.target.value as Category['type']|'ALL')}><option value="ALL">Semua Jenis</option>{Object.entries(typeLabels).map(([type,label])=><option key={type} value={type}>{label}</option>)}</select></div><div className="table-wrap"><table><thead><tr><th>Warna</th><th>Nama Kategori</th><th>Buku</th><th>Jenis</th><th>Status</th><th>Aksi</th></tr></thead><tbody>{categories.map((category) => <tr key={category.id}><td><span className="category-color-dot" style={{background:category.color}}/><code className="color-code">{category.color}</code></td><td><strong>{category.name}</strong></td><td><span className={`badge ${category.book}`}>{category.book==='HOUSE'?'Rumah':'Studio'}</span></td><td>{typeLabels[category.type]}</td><td><span className={`category-status ${category.active?'active':'inactive'}`}>{category.active?'Aktif':'Nonaktif'}</span></td><td><div className="row-actions">{canEdit && <button className="mini-btn" onClick={() => { setDeleting(null); setDraft({ ...category }); }} aria-label={`Edit ${category.name} ${category.book}`}>Edit</button>}{canEdit && <button className="mini-btn danger" onClick={() => { setDraft(null); setDeleting(category); }} aria-label={`Hapus ${category.name} ${category.book}`}>Hapus</button>}</div></td></tr>)}</tbody></table></div></article>
  </fieldset>;
}
