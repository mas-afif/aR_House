import { useState } from 'react';
import type { FinanceSession, Period, Routine } from '../domain/types';
import { createRoutinePayment, isRoutinePaid, validateRoutine } from '../domain/routines';
import { DeleteConfirmation } from './DeleteConfirmation';
import { LegacyModal } from './LegacyModal';
import { rupiah, dateID } from '../domain/finance';

export function Routines({ session, period, onChange, busy = false, onSaveRoutine, onPayRoutine, onDeleteRoutine }: { session: FinanceSession; period: Period; onChange: (session: FinanceSession) => void; busy?: boolean; onSaveRoutine?: (routine: Routine) => Promise<void>; onPayRoutine?: (id: string, month: number, year: number) => Promise<void>; onDeleteRoutine?: (id: string) => Promise<void> }) {
  const [draft, setDraft] = useState<Routine | null>(null);
  const [confirm, setConfirm] = useState<{ kind: 'pay' | 'delete'; routine: Routine } | null>(null);
  const [message, setMessage] = useState('');
  const live = session.mode === 'live';
  const accounts = session.accounts.filter((account) => account.book === 'HOUSE' && account.active !== false).map((account) => account.name);
  const paymentAccounts = draft?.fromAccount && !accounts.includes(draft.fromAccount) ? [...accounts, draft.fromAccount] : accounts;
  const [mode, setMode] = useState<'ALL'|'ONLINE'|'CASH_ATM'>('ALL');
  const [view, setView] = useState<'CARD'|'TABLE'>('CARD');
  const month = period.month;
  const unpaid = session.routines.filter((routine) => routine.active && (month === 'ALL' || !isRoutinePaid(session.transactions, routine.id, month, period.year)));
  async function execute() {
    if (!confirm || busy) return;
    try {
      if (confirm.kind === 'delete') {
        if (live && onDeleteRoutine) { await onDeleteRoutine(confirm.routine.id); setConfirm(null); setMessage('Permintaan hapus selesai. Periksa status sinkronisasi di atas.'); return; }
        onChange({ ...session, routines: session.routines.filter((routine) => routine.id !== confirm.routine.id) });
        setMessage('Tagihan contoh dihapus. Riwayat pembayaran tetap tersimpan.');
      } else {
        if (month === 'ALL') throw new Error('Pilih satu bulan untuk pembayaran.');
        if (live && onPayRoutine) {
          if (isRoutinePaid(session.transactions, confirm.routine.id, month, period.year)) throw new Error('Tagihan sudah dibayar pada periode ini.');
          await onPayRoutine(confirm.routine.id, month, period.year);
          setConfirm(null); setMessage('Permintaan pembayaran selesai. Periksa status sinkronisasi di atas.'); return;
        }
        const tx = createRoutinePayment(confirm.routine, session.transactions, month, period.year, `DEMO-${crypto.randomUUID()}`, accounts);
        onChange({ ...session, transactions: [...session.transactions, tx] });
        setMessage('Pembayaran contoh dicatat sebagai transaksi pengeluaran.');
      }
      setConfirm(null);
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Tindakan gagal.'); }
  }
  const active = session.routines.filter((routine)=>routine.active);
  const paid = active.filter((routine)=>month!=='ALL'&&isRoutinePaid(session.transactions,routine.id,month,period.year));
  const sum = (items: Routine[])=>items.reduce((total,item)=>total+item.amount,0);
  const filtered = session.routines.filter((routine)=>mode==='ALL'||routine.paymentMode===mode);
  const filteredActive = filtered.filter((routine)=>routine.active);
  const filteredUnpaid = filteredActive.filter((routine)=>!paid.some((item)=>item.id===routine.id));
  const actions = (routine: Routine)=><>{routine.active&&!paid.some((item)=>item.id===routine.id)&&<button className="mini-btn pay" disabled={month==='ALL'} aria-label={`Bayar ${routine.description}`} onClick={()=>{setDraft(null);setConfirm({kind:'pay',routine});}}>Tandai Dibayar</button>}<button className="mini-btn" aria-label={`Edit ${routine.description}`} onClick={()=>{setConfirm(null);setDraft({...routine});}}>Edit</button>{(!live||session.user.role==='ADMIN')&&<button className="mini-btn" aria-label={`Hapus ${routine.description}`} onClick={()=>{setDraft(null);setConfirm({kind:'delete',routine});}}>Hapus</button>}</>;
  return <fieldset disabled={busy} className="feature-fields">
    <div className="section-toolbar"><div><p className="eyebrow">RUMAH TANGGA</p><h3>Pengeluaran Rutin Bulanan</h3><p className="muted small-text">Gunakan ringkasan ini untuk menyiapkan uang Cash/ATM dan dana yang perlu dipindahkan ke rekening khusus pembayaran online.</p></div><button className="btn primary" onClick={()=>{setConfirm(null);setDraft({id:'',description:'',category:'Tagihan rumah',amount:0,dueDay:1,paymentMode:'ONLINE',fromAccount:accounts[0]||'',active:true});}}>+ Pengeluaran Rutin</button></div>
    <div className="routine-fund-grid">{([['cash','ATM','Ambil dari ATM',sum(unpaid.filter((r)=>r.paymentMode==='CASH_ATM')),`Total rencana Cash/ATM ${rupiah(sum(active.filter((r)=>r.paymentMode==='CASH_ATM')))}`],['online','↗','Transfer ke Rekening Online',sum(unpaid.filter((r)=>r.paymentMode==='ONLINE')),`Total rencana Online ${rupiah(sum(active.filter((r)=>r.paymentMode==='ONLINE')))}`],['total','Σ','Dana Belum Disiapkan / Dibayar',sum(unpaid),`${unpaid.length} pengeluaran belum dibayar`],['paid','✓','Sudah Dibayar',sum(paid),`${paid.length} pengeluaran selesai`]] as const).map(([kind,icon,label,value,sub])=><article className={`fund-card ${kind}`} key={kind}><div className="fund-icon">{icon}</div><div><span className="fund-label">{label}</span><strong>{rupiah(value)}</strong><small>{sub}</small></div></article>)}</div>
    <div className="routine-controls panel"><div className="segmented">{(['ALL','ONLINE','CASH_ATM'] as const).map((item)=><button className={`seg-btn ${mode===item?'active':''}`} key={item} onClick={()=>setMode(item)}>{item==='ALL'?'Semua':item==='ONLINE'?'Online':'Cash / ATM'}</button>)}</div><div className="segmented">{(['CARD','TABLE'] as const).map((item)=><button className={`seg-btn ${view===item?'active':''}`} key={item} onClick={()=>setView(item)}>{item==='CARD'?'Card':'Tabel'}</button>)}</div></div>
    <div className="mini-summary"><span className="summary-pill">Ditampilkan <b>{filtered.length}</b></span><span className="summary-pill">Aktif <b>{filteredActive.length}</b></span><span className="summary-pill">Belum dibayar <b>{filteredUnpaid.length}</b></span><span className="summary-pill">Total aktif <b>{rupiah(sum(filteredActive))}</b></span><span className="summary-pill">Sisa perlu disiapkan <b>{rupiah(sum(filteredUnpaid))}</b></span></div>
    {message && <p role="status">{message}</p>}
    {draft && <LegacyModal title={draft.id?'Edit Pengeluaran Rutin':'Pengeluaran Rutin'} eyebrow="RUMAH TANGGA" busy={busy} onClose={()=>setDraft(null)}><form className="form-grid" onSubmit={async (event) => {
      event.preventDefault();
      if (busy) return;
      const error = validateRoutine(draft, paymentAccounts); if (error) { setMessage(error); return; }
      if (live && onSaveRoutine) {
        try { await onSaveRoutine({ ...draft, description: draft.description.trim(), category: draft.category.trim() }); setDraft(null); setMessage('Permintaan penyimpanan selesai. Periksa status sinkronisasi di atas.'); }
        catch (error) { setMessage(error instanceof Error ? error.message : 'Tagihan gagal disimpan.'); }
        return;
      }
      const saved = { ...draft, id: draft.id || `RUT-${crypto.randomUUID()}`, description: draft.description.trim(), category: draft.category.trim() };
      onChange({ ...session, routines: draft.id ? session.routines.map((routine) => routine.id === draft.id ? saved : routine) : [...session.routines, saved] });
      setDraft(null); setMessage('Tagihan contoh disimpan.');
    }}>
      <label>Nama tagihan<input required value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} /></label>
      <label>Kategori<select required value={draft.category} onChange={(event)=>setDraft({...draft,category:event.target.value})}>{!session.categories.some((category)=>category.book==='HOUSE'&&category.type==='EXPENSE'&&category.active&&category.name===draft.category)&&<option value={draft.category}>{draft.category}</option>}{session.categories.filter((category)=>category.book==='HOUSE'&&category.type==='EXPENSE'&&category.active).map((category)=><option key={category.id}>{category.name}</option>)}</select></label>
      <label>Nominal tagihan<input type="number" min="1" required value={draft.amount || ''} onChange={(e) => setDraft({ ...draft, amount: Number(e.target.value) })} /></label>
      <label>Tanggal jatuh tempo<input type="number" min="1" max="31" required value={draft.dueDay} onChange={(e) => setDraft({ ...draft, dueDay: Number(e.target.value) })} /></label>
      <label>Metode pembayaran<select value={draft.paymentMode} onChange={(e) => { const paymentMode = e.target.value as Routine['paymentMode']; setDraft({ ...draft, paymentMode, fromAccount: accounts.find((name) => paymentMode === 'ONLINE' ? /bank/i.test(name) : /tunai|cash/i.test(name)) || accounts[0] || '' }); }}><option value="ONLINE">Online</option><option value="CASH_ATM">Cash / ATM</option></select></label>
      <label>Akun pembayaran<select value={draft.fromAccount} onChange={(e) => setDraft({ ...draft, fromAccount: e.target.value })}><option value="">Pilih akun</option>{paymentAccounts.map((account) => <option key={account}>{account}</option>)}</select></label>
      <label className="span-2">Catatan tagihan<textarea value={draft.note ?? ''} onChange={(event) => setDraft({ ...draft, note: event.target.value })} /></label>
      <label className="check-label"><input type="checkbox" checked={draft.active} onChange={(e) => setDraft({ ...draft, active: e.target.checked })} />Aktif</label>
      <div className="span-2 modal-actions"><button type="button" className="btn ghost" onClick={() => setDraft(null)}>Batal tagihan</button><button className="btn primary">Simpan tagihan</button></div>
    </form></LegacyModal>}
    {confirm?.kind === 'delete' && <DeleteConfirmation name={confirm.routine.description} description="Tagihan dihapus dari daftar rutin. Riwayat transaksi pembayaran tetap disimpan." live={live} busy={busy} onCancel={() => setConfirm(null)} onConfirm={execute} />}
    {confirm?.kind === 'pay' && <article className="panel" role="alert"><p>{`Catat pembayaran ${live ? 'asli' : 'contoh'} ${confirm.routine.description} untuk ${month}/${period.year}?`}</p><div className="modal-actions"><button className="btn ghost" onClick={() => setConfirm(null)}>Batal</button><button className="btn primary" onClick={execute}>Konfirmasi pembayaran</button></div></article>}
    {view==='CARD'?<div className="routine-grid">{filtered.map((routine)=>{
      const payment=session.transactions.find((tx)=>tx.routineId===routine.id&&month!=='ALL'&&tx.date.startsWith(`${period.year}-${String(month).padStart(2,'0')}-`));
      return <article className={`routine-card ${routine.active?'':'inactive'}`} key={routine.id}><div className="routine-top"><div><span className={`status-badge ${payment?'paid':'unpaid'}`}>{payment?'Sudah Dibayar':'Belum Dibayar'}</span><h4>{routine.description}</h4><span className="tiny muted">{routine.category}</span></div><span className={`payment-badge ${routine.paymentMode==='CASH_ATM'?'cash':'online'}`}>{routine.paymentMode==='CASH_ATM'?'Cash / ATM':'Online'}</span></div><div className="routine-amount">{rupiah(routine.amount)}</div><div className="routine-meta"><span>Jatuh tempo tanggal {routine.dueDay}</span><span>{routine.fromAccount||'-'}</span>{payment&&<span>Dibayar {dateID(payment.date)}</span>}</div><div className="routine-actions">{actions(routine)}</div></article>;
    })}{!filtered.length&&<article className="panel empty-routine">Tidak ada pengeluaran rutin pada filter ini.</article>}</div>:<div className="table-wrap panel"><table className="routine-table"><thead><tr><th>Status</th><th>Pengeluaran</th><th>Metode</th><th>Jatuh Tempo</th><th>Akun</th><th className="align-right">Nominal</th><th>Aksi</th></tr></thead><tbody>{filtered.map((routine)=><tr className={routine.active?'':'inactive-row'} key={routine.id}><td><span className={`status-badge ${paid.some((item)=>item.id===routine.id)?'paid':'unpaid'}`}>{paid.some((item)=>item.id===routine.id)?'Sudah Dibayar':'Belum Dibayar'}</span></td><td><strong>{routine.description}</strong><div className="tiny muted">{routine.category}</div></td><td><span className={`payment-badge ${routine.paymentMode==='CASH_ATM'?'cash':'online'}`}>{routine.paymentMode==='CASH_ATM'?'Cash / ATM':'Online'}</span></td><td>Tgl {routine.dueDay}</td><td>{routine.fromAccount}</td><td className="align-right routine-table-amount">{rupiah(routine.amount)}</td><td><div className="row-actions">{actions(routine)}</div></td></tr>)}</tbody></table></div>}
  </fieldset>;
}
