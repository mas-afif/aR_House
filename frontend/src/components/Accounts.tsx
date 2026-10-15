import type { FinanceSession } from '../domain/types';
import { calculateBalances } from '../domain/accounts';
import { rupiah } from '../domain/finance';
export function Accounts({session}: {session:FinanceSession}) {
  const accounts=calculateBalances(session.accounts,session.transactions).filter((account)=>account.active!==false);
  return <div className="content-grid"><article className="panel span-2"><div className="panel-head"><div><p className="eyebrow">SALDO BERJALAN</p><h3>Rekening & Kas</h3></div></div><div className="account-card-grid">{accounts.map((account)=><div className="account-card" key={account.id}><div className="meta">{account.book==='HOUSE'?'RUMAH TANGGA':'AR STUDIO'} · {account.type||(/tunai|cash/i.test(account.name)?'CASH':'BANK')}</div><div><b>{account.name}</b></div><div className="balance">{rupiah(account.balance)}</div><div className="meta">Saldo awal {rupiah(account.openingBalance)}</div></div>)}</div></article><article className="panel"><div className="panel-head"><div><p className="eyebrow">ATURAN</p><h3>Pencatatan</h3></div></div><div className="rules"><p><b>Pemasukan</b> → akun tujuan.</p><p><b>Pengeluaran / prive</b> → akun asal.</p><p><b>Transfer</b> → akun asal + tujuan.</p><p><b>Tarik ATM</b> → Bank ke Tunai, bukan pengeluaran.</p></div></article></div>;
}
