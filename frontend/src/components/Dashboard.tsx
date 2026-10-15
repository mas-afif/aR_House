import { rupiah, summarize, typeLabels, dateID } from '../domain/finance';
import type { Account, BookFilter, Category, Transaction } from '../domain/types';
import { calculateBalances } from '../domain/accounts';
import { DashboardCharts } from './DashboardCharts';

export function Dashboard({ transactions, allTransactions, categories, accounts, book, year, onShowTransactions }: { transactions: Transaction[]; allTransactions: Transaction[]; categories: Category[]; accounts: Account[]; book: BookFilter; year: number; onShowTransactions: () => void }) {
  const summary = summarize(transactions);
  const studio = summarize(transactions.filter((tx)=>tx.book==='STUDIO')).net;
  const balances = calculateBalances(accounts, allTransactions).filter((account)=>account.active!==false && (book==='ALL'||account.book===book));
  const balance = balances.reduce((sum,account)=>sum+account.balance,0);
  const positive = (value:number) => value>=0 ? 'positive' : 'negative';
  const cards: [string,number,string,string][] = book==='STUDIO' ? [['Pemasukan Studio',summary.income,'positive','Periode terpilih'],['Biaya Studio',summary.expense,'negative','Periode terpilih'],['Laba Studio',summary.net,positive(summary.net),'Pendapatan − biaya'],['Saldo Studio',balance,'','Bank + Tunai']] : book==='HOUSE' ? [['Pemasukan Rumah',summary.income,'positive','Periode terpilih'],['Pengeluaran Rumah',summary.expense,'negative','Periode terpilih'],['Sisa Bulanan',summary.net,positive(summary.net),'Pemasukan − pengeluaran'],['Saldo Rumah',balance,'','Bank + Tunai']] : [['Total Pemasukan',summary.income,'positive','Periode terpilih'],['Total Pengeluaran',summary.expense,'negative','Periode terpilih'],['Arus Kas Bersih',summary.net,positive(summary.net),'Pemasukan − pengeluaran'],['Laba AR Studio',studio,positive(studio),'Pendapatan − biaya studio']];
  return <>
    <div className="kpi-grid">{cards.map(([label,value,color,sub])=><article className={`kpi ${color}`} key={label}><div className="label">{label}</div><div className="value">{rupiah(value)}</div><div className="sub">{sub}</div></article>)}</div>
    <DashboardCharts allTransactions={allTransactions} filteredTransactions={transactions} categories={categories} book={book} year={year} />
    <div className="content-grid"><article className="panel"><div className="panel-head"><div><p className="eyebrow">SALDO</p><h3>Akun</h3></div></div><div className="account-list">{balances.map((account)=><div className="account-row" key={account.id}><div><span className="name">{account.name}</span><span className="book">{account.book==='HOUSE'?'RUMAH TANGGA':'AR STUDIO'}</span></div><strong>{rupiah(account.balance)}</strong></div>)}</div></article>
    <article className="panel span-2"><div className="panel-head"><div><p className="eyebrow">TERBARU</p><h3>Transaksi Terakhir</h3></div><button className="text-btn" onClick={onShowTransactions}>Lihat semua</button></div><div className="table-wrap"><table><thead><tr><th>Tanggal</th><th>Buku</th><th>Jenis</th><th>Uraian</th><th>Nominal</th></tr></thead><tbody>{transactions.slice(0,8).map((tx)=><tr key={tx.id}><td>{dateID(tx.date)}</td><td><span className={`badge ${tx.book}`}>{tx.book==='HOUSE'?'Rumah':'Studio'}</span></td><td>{typeLabels[tx.type]}</td><td>{tx.description||tx.category}</td><td className={`money ${tx.type.toLowerCase()}`}>{tx.type==='INCOME'?'+':tx.type==='TRANSFER'?'':'−'} {rupiah(tx.amount)}</td></tr>)}{!transactions.length&&<tr><td colSpan={5}>Belum ada transaksi.</td></tr>}</tbody></table></div></article></div>
  </>;
}
