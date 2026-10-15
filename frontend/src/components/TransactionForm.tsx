import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Account, Category, Transaction } from '../domain/types';
import { LegacyModal } from './LegacyModal';
import { typeLabels, validateTransaction } from '../domain/finance';

export function TransactionForm({ initial, categories, accountDefinitions, busy, onSave, onCancel }: {
  initial: Transaction; categories: Category[]; accountDefinitions: Account[]; busy: boolean; onSave: (transaction: Transaction) => void; onCancel: () => void;
}) {
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState('');
  const accounts = accountDefinitions.filter((account) => account.book === draft.book && (account.active !== false || (initial.id && [initial.fromAccount, initial.toAccount].includes(account.name)))).map((account) => account.name);
  const availableCategories = categories.filter((category) => category.active && category.book === draft.book && category.type === draft.type);
  const historicalCategory = initial.id && draft.book === initial.book && draft.type === initial.type && draft.category === initial.category;
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const transaction = { ...draft, description: draft.description.trim(), category: draft.category.trim(), party: draft.party?.trim() ?? '', note: draft.note?.trim() ?? '',
      fromAccount: draft.type === 'INCOME' ? '' : draft.fromAccount,
      toAccount: ['INCOME', 'TRANSFER'].includes(draft.type) ? draft.toAccount : '',
    };
    if (!historicalCategory && !availableCategories.some((category) => category.name === draft.category)) { setError('Pilih kategori aktif yang sesuai buku dan jenis.'); return; }
    const message = validateTransaction(transaction, accounts);
    if (message) { setError(message); return; }
    onSave(transaction);
  }
  return <LegacyModal title={initial.id?'Edit Transaksi':'Tambah Transaksi'} eyebrow="TRANSAKSI" busy={busy} onClose={onCancel}>
    <form onSubmit={submit}><fieldset disabled={busy} className="form-grid transaction-fields">
      <label>Tanggal<input type="date" required value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} /></label>
      <label>Buku<select value={draft.book} onChange={(e) => setDraft({ ...draft, book: e.target.value as Transaction['book'], fromAccount: '', toAccount: '', category: '', type: draft.type === 'PRIVE' ? 'EXPENSE' : draft.type })}><option value="HOUSE">Rumah Tangga</option><option value="STUDIO">AR Studio</option></select></label>
      <label>Jenis<select value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value as Transaction['type'], category: '' })}>{Object.entries(typeLabels).filter(([type]) => type !== 'PRIVE' || draft.book === 'STUDIO').map(([type, label]) => <option key={type} value={type}>{label}</option>)}</select></label>
      <label>Kategori<select required value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })}><option value="">Pilih kategori</option>{historicalCategory && !availableCategories.some((category) => category.name === initial.category) && <option value={initial.category}>{initial.category} (riwayat)</option>}{availableCategories.map((category) => <option key={category.id} value={category.name}>{category.name}</option>)}</select></label>
      <label className="span-2">Uraian / Layanan<input required value={draft.description} onChange={(event)=>setDraft({...draft,description:event.target.value})}/></label>
      <label>Klien / Pihak<input value={draft.party??''} onChange={(event)=>setDraft({...draft,party:event.target.value})}/></label>
      <label>Metode<select value={draft.method??'Transfer'} onChange={(event)=>setDraft({...draft,method:event.target.value})}>{['Transfer','Cash','Debit','QRIS','Online','Lainnya'].map((method)=><option key={method}>{method}</option>)}{draft.method&&!['Transfer','Cash','Debit','QRIS','Online','Lainnya'].includes(draft.method)&&<option>{draft.method}</option>}</select></label>
      <label>Akun Asal<select value={draft.fromAccount} onChange={(event)=>setDraft({...draft,fromAccount:event.target.value})}><option value="">— Tidak ada —</option>{accounts.map((account)=><option key={account}>{account}</option>)}</select></label>
      <label>Akun Tujuan<select value={draft.toAccount} onChange={(event)=>setDraft({...draft,toAccount:event.target.value})}><option value="">— Tidak ada —</option>{accounts.map((account)=><option key={account}>{account}</option>)}</select></label>
      <label className="span-2">Nominal (Rp)<input type="number" required min="0" step="1" value={draft.amount||''} onChange={(event)=>setDraft({...draft,amount:Number(event.target.value)})}/></label>
      <label className="span-2">Catatan<textarea rows={3} value={draft.note??''} onChange={(event)=>setDraft({...draft,note:event.target.value})}/></label>
      <div className="span-2 hint">{({INCOME:'Pemasukan: pilih Akun Tujuan.',EXPENSE:'Pengeluaran: pilih Akun Asal.',TRANSFER:'Transfer: pilih Akun Asal dan Akun Tujuan.',PRIVE:'Prive: pilih Akun Asal Studio.'})[draft.type]}</div>
      {error && <p className="span-2 login-error" role="alert">{error}</p>}
      <div className="span-2 modal-actions"><button type="button" className="btn ghost" onClick={onCancel}>Batal</button><button className="btn primary">{busy ? 'Menyimpan…' : 'Simpan'}</button></div>
    </fieldset></form>
  </LegacyModal>;
}
