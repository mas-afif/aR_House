import { useEffect, useState } from 'react';
import type { FinanceSession, Period, SavingPlan, SavingSummary } from '../domain/types';
import { createSavingTransfer, saveSavingPlan, savingSummary } from '../domain/savings';
import { calculateBalances } from '../domain/accounts';
import { DeleteConfirmation } from './DeleteConfirmation';
import { LegacyModal } from './LegacyModal';
import { FinanceChart } from './FinanceChart';
import { categoryColor } from './DashboardCharts';
import { rupiah } from '../domain/finance';

export function Savings({ session, period, onChange, busy = false, onLoadSaving, onSaveSaving, onTransferSaving, onDeleteSaving }: { session: FinanceSession; period: Period; onChange: (session: FinanceSession) => void; busy?: boolean; onLoadSaving?: (period: Period) => Promise<SavingSummary>; onSaveSaving?: (plan: SavingPlan) => Promise<void>; onTransferSaving?: (id: string, amount: number, month: number, year: number) => Promise<void>; onDeleteSaving?: (id: string) => Promise<void> }) {
  const [draft, setDraft] = useState<SavingPlan | null>(null);
  const [transfer, setTransfer] = useState<{ id: string; amount: number } | null>(null);
  const [deleting, setDeleting] = useState<SavingPlan | null>(null);
  const [message, setMessage] = useState('');
  const live = session.mode === 'live';
  const [loaded, setLoaded] = useState<{ session: FinanceSession; summary?: SavingSummary; error?: string } | null>(null);
  useEffect(() => {
    if (!live || !session.savingsSupported || !onLoadSaving) return;
    let active = true;
    onLoadSaving(period).then((summary) => { if (active) setLoaded({ session, summary }); }).catch((error) => { if (active) setLoaded({ session, error: error instanceof Error ? error.message : 'Saving gagal dimuat.' }); });
    return () => { active = false; };
  }, [live, session, period, onLoadSaving]);
  const ready = !live || (loaded?.session === session && !!loaded.summary);
  const summary = live ? loaded?.summary ?? { available: 0, totalPercent: 0, unallocated: 0, plans: [] } : savingSummary(session, period);
  const accounts = session.accounts.filter((account) => account.book === 'HOUSE' && account.active !== false);
  if (live && !session.savingsSupported) return <article className="panel"><h2>Saving / Tabungan</h2><p>{session.savingsError || 'Backend belum menyediakan data Saving yang sesuai. Alokasi dan transfer belum dapat diaktifkan.'}</p></article>;
  return <><p role="status">{live && !ready ? loaded?.error || 'Memuat Saving dari backend…' : ''}</p><fieldset disabled={busy || !ready} className="feature-fields">
    <div className="section-toolbar"><div><p className="eyebrow">RUMAH TANGGA</p><h3>Saving & Alokasi Sisa Dana</h3><p className="muted small-text">Atur persentase saving dari sisa pemasukan Rumah Tangga. Transfer ke rekening tabungan dicatat sebagai transfer antar rekening, bukan pengeluaran.</p></div><button className="btn primary" onClick={()=>{setTransfer(null);setDeleting(null);setDraft({id:'',name:'',percent:10,fromAccount:accounts[0]?.name||'',toAccount:accounts[1]?.name||'',active:true});}}>+ Alokasi Saving</button></div>
    {period.month==='ALL'&&<p className="hint">Pilih satu bulan untuk mencatat transfer saving.</p>}
    <div className="saving-kpi-grid">{([['primary','Sisa Dana Rumah Tangga',summary.available,'Pemasukan − pengeluaran bulan terpilih'],['','Target Saving',summary.plans.filter((plan)=>plan.active).reduce((sum,plan)=>sum+plan.target,0),`${summary.totalPercent}% dari sisa dana`],['accent','Sudah Dipindahkan',summary.plans.filter((plan)=>plan.active).reduce((sum,plan)=>sum+plan.transferred,0),'Transfer ke rekening saving bulan ini'],['','Masih Harus Ditransfer',Math.max(0,summary.plans.filter((plan)=>plan.active).reduce((sum,plan)=>sum+plan.target-plan.transferred,0)),`Sisa tidak dialokasikan ${rupiah(summary.unallocated)}`]] as const).map(([kind,label,value,sub])=><article className={`saving-kpi ${kind}`} key={label}><span className="label">{label}</span><strong>{rupiah(value)}</strong><small>{sub}</small></article>)}</div>
    {message && <p role="status">{message}</p>}
    {draft && <LegacyModal title={draft.id?'Edit Alokasi Saving':'Alokasi Saving'} eyebrow="SAVING" busy={busy} onClose={()=>setDraft(null)}><form className="form-grid" onSubmit={async (event) => {
      event.preventDefault();
      if (busy || !ready) return;
      try {
        saveSavingPlan({ ...session, savings: summary.plans }, draft);
        if (live && onSaveSaving) { await onSaveSaving(draft); setMessage('Permintaan alokasi selesai. Periksa status sinkronisasi di atas.'); }
        else { onChange(saveSavingPlan(session, { ...draft, id: draft.id || `SAV-${crypto.randomUUID()}` })); setMessage('Alokasi saving contoh disimpan.'); }
        setDraft(null);
      }
      catch (error) { setMessage(error instanceof Error ? error.message : 'Alokasi gagal disimpan.'); }
    }}>
      <label>Nama alokasi<input required value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label>
      <label>Persentase<input type="number" min="0.1" max="100" step="0.1" required value={draft.percent} onChange={(event) => setDraft({ ...draft, percent: Number(event.target.value) })} /></label>
      <label>Akun asal saving<select value={draft.fromAccount} onChange={(event) => setDraft({ ...draft, fromAccount: event.target.value })}>{accounts.map((account) => <option key={account.id}>{account.name}</option>)}</select></label>
      <label>Akun tujuan saving<select value={draft.toAccount} onChange={(event) => setDraft({ ...draft, toAccount: event.target.value })}>{accounts.map((account) => <option key={account.id}>{account.name}</option>)}</select></label>
      <label className="span-2">Catatan alokasi<textarea value={draft.note ?? ''} onChange={(event) => setDraft({ ...draft, note: event.target.value })} /></label>
      <label className="check-label"><input type="checkbox" checked={draft.active} onChange={(event) => setDraft({ ...draft, active: event.target.checked })} />Aktif</label>
      <div className="span-2 modal-actions"><button type="button" className="btn ghost" onClick={() => setDraft(null)}>Batal alokasi</button><button className="btn primary">Simpan alokasi</button></div>
    </form></LegacyModal>}
    {transfer && <LegacyModal title="Transfer Saving" eyebrow="SAVING" busy={busy} onClose={()=>setTransfer(null)}><form className="form-grid" onSubmit={async (event) => {
      event.preventDefault();
      if (busy || !ready) return;
      try {
        if (live && onTransferSaving) {
          const plan = summary.plans.find((item) => item.id === transfer.id);
          if (period.month === 'ALL' || !plan?.active) throw new Error('Pilih satu bulan dan alokasi aktif.');
          if (!Number.isInteger(transfer.amount) || transfer.amount <= 0 || transfer.amount > plan.remaining) throw new Error('Nominal tidak valid atau melebihi sisa target.');
          const balance = calculateBalances(session.accounts, session.transactions).find((account) => account.name === plan.fromAccount)?.balance ?? 0;
          if (transfer.amount > balance) throw new Error('Saldo akun asal tidak cukup.');
          await onTransferSaving(transfer.id, transfer.amount, period.month, period.year);
          setMessage('Permintaan transfer selesai. Periksa status sinkronisasi di atas.');
        } else { const tx = createSavingTransfer(session, transfer.id, period, transfer.amount, `DEMO-${crypto.randomUUID()}`); onChange({ ...session, transactions: [...session.transactions, tx] }); setMessage('Transfer saving contoh dicatat. Saldo akun sudah diperbarui.'); }
        setTransfer(null);
      }
      catch (error) { setMessage(error instanceof Error ? error.message : 'Transfer gagal.'); }
    }}><p className="span-2">{summary.plans.find((plan) => plan.id === transfer.id)?.name} · periode {period.month}/{period.year}</p><label>Nominal transfer<input type="number" min="1" step="1" required value={transfer.amount || ''} onChange={(event) => setTransfer({ ...transfer, amount: Number(event.target.value) })} /></label><div className="span-2 modal-actions"><button type="button" className="btn ghost" onClick={() => setTransfer(null)}>Batal transfer</button><button className="btn primary">Catat transfer {live ? 'akun asli' : 'contoh'}</button></div></form></LegacyModal>}
    {deleting && <DeleteConfirmation name={deleting.name} description="Alokasi dihapus dari rencana Saving. Transaksi transfer yang sudah dicatat tetap disimpan." live={live} busy={busy} onCancel={() => setDeleting(null)} onConfirm={async () => {
      if (live && onDeleteSaving) { await onDeleteSaving(deleting.id); setMessage('Permintaan hapus selesai. Periksa status sinkronisasi di atas.'); }
      else { onChange({ ...session, savings: session.savings.filter((plan) => plan.id !== deleting.id) }); setMessage('Alokasi contoh dihapus.'); }
      setDeleting(null);
    }} />}

    <div className="saving-layout"><article className="panel span-2"><div className="panel-head"><div><p className="eyebrow">ALOKASI BULANAN</p><h3>Rencana Saving</h3></div><div className="summary-pill">Total alokasi <b>{summary.totalPercent}%</b></div></div><div className="saving-list">{summary.plans.map((plan)=>{
      const progress=plan.target>0?Math.min(100,plan.transferred/plan.target*100):0;
      return <div className={`saving-row ${plan.active?'':'inactive'}`} key={plan.id}><div><span className={`saving-status ${plan.remaining<=0&&plan.target>0?'done':'pending'}`}>{plan.remaining<=0&&plan.target>0?'Terpenuhi':'Belum penuh'}</span><h4>{plan.name}</h4><div className="tiny muted">{plan.fromAccount} → {plan.toAccount}</div><div className="saving-progress"><span style={{width:`${progress}%`}}/></div></div><div className="saving-pct">{plan.percent}%</div><div className="saving-money"><small>Target</small><strong>{rupiah(plan.target)}</strong></div><div className="saving-money"><small>Sudah / Sisa</small><strong>{rupiah(plan.transferred)}</strong><small>Sisa {rupiah(plan.remaining)}</small></div><div className="saving-actions">{plan.active&&plan.remaining>0&&<button className="mini-btn transfer" aria-label={`Transfer ${plan.name}`} disabled={period.month==='ALL'} onClick={()=>{setDraft(null);setDeleting(null);setTransfer({id:plan.id,amount:plan.remaining});}}>Transfer</button>}<button className="mini-btn" aria-label={`Edit ${plan.name}`} onClick={()=>{setTransfer(null);setDeleting(null);setDraft({...plan});}}>Edit</button>{(!live||session.user.role==='ADMIN')&&<button className="mini-btn" aria-label={`Hapus ${plan.name}`} onClick={()=>{setDraft(null);setTransfer(null);setDeleting(plan);}}>Hapus</button>}</div></div>;
    })}{!summary.plans.length&&<div className="saving-empty">Belum ada alokasi saving.</div>}</div></article><article className="panel"><div className="panel-head"><div><p className="eyebrow">KOMPOSISI</p><h3>Persentase Saving</h3></div></div><div className="chart-wrap saving-chart-wrap"><FinanceChart label="Persentase Saving" config={{type:'doughnut',data:{labels:summary.plans.filter((plan)=>plan.active&&plan.percent>0).map((plan)=>plan.name).concat(summary.unallocated>0?['Sisa tidak dialokasikan']:[]),datasets:[{data:summary.plans.filter((plan)=>plan.active&&plan.percent>0).map((plan)=>plan.target).concat(summary.unallocated>0?[summary.unallocated]:[]),backgroundColor:summary.plans.filter((plan)=>plan.active&&plan.percent>0).map((plan)=>categoryColor(plan.name,session.categories,'HOUSE')).concat(summary.unallocated>0?['#94a3b8']:[]),borderWidth:3,borderColor:'#fff',hoverOffset:8}]},options:{responsive:true,maintainAspectRatio:false,animation:false,plugins:{legend:{display:false},tooltip:{callbacks:{label:(ctx)=>`${ctx.label}: ${rupiah(Number(ctx.raw))}`}}},cutout:'64%'}}}/></div><div className="chart-legend-list saving-chart-legend">{summary.plans.filter((plan)=>plan.active&&plan.percent>0).map((plan)=><div className="chart-legend-item" key={plan.id}><span className="chart-dot" style={{background:categoryColor(plan.name,session.categories,'HOUSE')}}/><span className="chart-legend-name">{plan.name}</span><strong>{rupiah(plan.target)}</strong><small>{summary.available?((plan.target/summary.available)*100).toLocaleString('id-ID',{maximumFractionDigits:1}):0}%</small></div>)}{summary.unallocated>0&&<div className="chart-legend-item"><span className="chart-dot" style={{background:'#94a3b8'}}/><span className="chart-legend-name">Sisa tidak dialokasikan</span><strong>{rupiah(summary.unallocated)}</strong><small>{summary.available?((summary.unallocated/summary.available)*100).toLocaleString('id-ID',{maximumFractionDigits:1}):0}%</small></div>}</div><div className="saving-account-info">{accounts.map((account)=>{const remaining=summary.plans.filter((plan)=>plan.active&&plan.toAccount===account.name).reduce((sum,plan)=>sum+plan.remaining,0);return remaining>0?<div className="saving-account-line" key={account.id}><b>{account.name}</b><br/><span className="muted">Perlu ditransfer {rupiah(remaining)}</span></div>:null;})}</div></article></div>
  </fieldset></>;
}
