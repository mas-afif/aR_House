import { useRef, useState } from 'react';
import { Dashboard } from './components/Dashboard';
import { TransactionTable } from './components/TransactionTable';
import { TransactionForm } from './components/TransactionForm';
import { Routines } from './components/Routines';
import { Profile } from './components/Profile';
import { Accounts } from './components/Accounts';
import { Categories } from './components/Categories';
import { Savings } from './components/Savings';
import { Sidebar } from './components/Sidebar';
import { PeriodToolbar } from './components/PeriodToolbar';
import { pages, selectedBook, hasPeriodFilter } from './domain/navigation';
import type { Page } from './domain/navigation';
import { DeleteConfirmation } from './components/DeleteConfirmation';
import { Login } from './components/Login';
import { financeService } from './services/financeService';
import { isSessionExpired } from './services/sessionErrors';
import { saveAndRefresh } from './services/transactionSync';
import { filterTransactions } from './domain/finance';
import type { BookFilter, FinanceSession, Period, Transaction, TransactionType } from './domain/types';

export default function App() {
  const [session, setSession] = useState<FinanceSession | null>(null);
  const [logoutBusy, setLogoutBusy] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [page, setPage] = useState<Page>('ALL');
  const [book, setBook] = useState<BookFilter>('ALL');
  const [period, setPeriod] = useState<Period>({ month: 10, year: 2026 });
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [deleting, setDeleting] = useState<Transaction | null>(null);
  const [loginNotice, setLoginNotice] = useState('');
  const [notice, setNotice] = useState('');
  const operationLock = useRef(false);
  const [savingBusy, setSavingBusy] = useState(false);
  const [needsRefresh, setNeedsRefresh] = useState(false);
  const [typeFilter, setTypeFilter] = useState<TransactionType | 'ALL'>('ALL');
  const [search, setSearch] = useState('');
  const transactions = filterTransactions(session?.transactions ?? [], selectedBook(page, book), period)
    .filter((tx) => page !== 'transactions' || (typeFilter==='ALL'||tx.type===typeFilter))
    .filter((tx) => page !== 'transactions' || `${tx.description} ${tx.category} ${tx.party ?? ''} ${tx.note ?? ''}`.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b.date.localeCompare(a.date));

  function expireSession(message: string) {
    financeService.clearSession();
    setSession(null); setEditing(null); setDeleting(null); setNeedsRefresh(false);
    setPage('ALL'); setBook('ALL'); setSearch(''); setNotice('');
    setLoginNotice(`${message} Silakan masuk kembali.`);
  }

  async function logout() {
    setLogoutBusy(true);
    try { await financeService.logout(); } catch { /* Tetap hapus sesi lokal jika koneksi terputus. */ }
    finally {
      setSession(null);
      setLoginNotice('');
      setNeedsRefresh(false);
      setEditing(null);
      setDeleting(null);
      setNotice('');
      setPage('ALL');
      setBook('ALL');
      setSearch(''); setTypeFilter('ALL');
      setPeriod({ month: 10, year: 2026 });
      setLogoutBusy(false);
    }
  }

  async function refreshLiveData() {
    if (operationLock.current) return;
    operationLock.current = true; setSavingBusy(true);
    try { setSession(await financeService.refresh()); setNeedsRefresh(false); setNotice('Data akun asli diperbarui.'); }
    catch (error) { if (isSessionExpired(error)) expireSession('Sesi akun asli berakhir.'); else setNotice(error instanceof Error ? error.message : 'Data belum dapat dimuat ulang.'); }
    finally { operationLock.current = false; setSavingBusy(false); }
  }

  async function runLiveOperation(save: () => Promise<void>, label: string, operation: 'save' | 'delete' = 'save') {
    if (operationLock.current || needsRefresh) throw new Error('Muat ulang data sebelum melanjutkan.');
    operationLock.current = true; setSavingBusy(true); setNotice('');
    try {
      const result = await saveAndRefresh(null, { save, refresh: financeService.refresh }, label, operation);
      if (result.status === 'saved' && result.authExpired) { expireSession(result.message); return; }
      if (result.session) setSession(result.session);
      setNeedsRefresh(!result.session); setNotice(result.message);
    } catch (error) { if (isSessionExpired(error)) expireSession('Sesi akun asli berakhir.'); throw error; }
    finally { operationLock.current = false; setSavingBusy(false); }
  }

  async function saveTransaction(transaction: Transaction) {
    if (operationLock.current || needsRefresh) return;
    if (session?.mode === 'live') {
      operationLock.current = true; setSavingBusy(true); setNotice('');
      try {
        const result = await saveAndRefresh(transaction, { save: financeService.saveTransaction, refresh: financeService.refresh });
        if (result.status === 'saved' && result.authExpired) { expireSession(result.message); return; }
        if (result.session) setSession(result.session);
        setNeedsRefresh(!result.session);
        setEditing(null); setPage('transactions'); setBook(transaction.book); setSearch('');
        setPeriod({ month: Number(transaction.date.slice(5, 7)), year: Number(transaction.date.slice(0, 4)) });
        setNotice(result.message);
      } catch (error) { if (isSessionExpired(error)) expireSession('Sesi akun asli berakhir.'); else setNotice(error instanceof Error ? error.message : 'Transaksi gagal disimpan.'); }
      finally { operationLock.current = false; setSavingBusy(false); }
      return;
    }
    const saved = { ...transaction, id: transaction.id || `DEMO-${crypto.randomUUID()}` };
    setSession((current) => current ? { ...current, transactions: transaction.id
      ? current.transactions.map((tx) => tx.id === transaction.id ? saved : tx)
      : [...current.transactions, saved] } : null);
    setPeriod({ month: Number(saved.date.slice(5, 7)), year: Number(saved.date.slice(0, 4)) });
    setBook(saved.book);
    setSearch('');
    setPage('transactions');
    setEditing(null);
    setNotice('Transaksi contoh disimpan.');
  }

  async function deleteTransaction() {
    if (!deleting || savingBusy || needsRefresh) return;
    if (session?.mode === 'live') {
      await runLiveOperation(() => financeService.deleteRecord('deleteTransaction', deleting.id), 'Transaksi asli', 'delete');
      setDeleting(null); return;
    }
    setSession((current) => current ? { ...current, transactions: current.transactions.filter((tx) => tx.id !== deleting.id) } : null);
    setDeleting(null);
    setNotice('Transaksi contoh dihapus.');
  }

  if (!session) return <Login notice={loginNotice} onLogin={(next) => { setLoginNotice(''); setSession(next); if (next.mode === 'live') { const now = new Date(); setPeriod({ month: now.getMonth() + 1, year: now.getFullYear() }); } }} />;
  const live = session.mode === 'live';

  return <div className="preview-shell">
    <a className="skip-link" href="#main-content">Langsung ke isi halaman</a>
    <Sidebar user={session.user} page={page} open={sidebarOpen} logoutBusy={logoutBusy || savingBusy} live={live} onLogout={logout} onNavigate={(next) => { if (savingBusy) return; setPage(next); setSidebarOpen(false); setEditing(null); setDeleting(null); if (!needsRefresh) setNotice(''); }} />
    <main className="main" id="main-content" tabIndex={-1}>
      <header className="topbar"><button className="icon-btn mobile-only" aria-label="Buka menu" onClick={()=>setSidebarOpen(!sidebarOpen)}>☰</button><div><p className="eyebrow">{page==='STUDIO'?'AR STUDIO':['HOUSE','routines','savings'].includes(page)?'RUMAH TANGGA':page==='profile'?'AKUN':page==='categories'?'PENGATURAN':'RINGKASAN KEUANGAN'}</p><h2>{page==='ALL'?'Dashboard Keseluruhan':page==='STUDIO'?'Dashboard AR Studio':page==='HOUSE'?'Dashboard Rumah Tangga':page==='profile'?'Profil & Pengaturan':pages.find((item)=>item.id===page)?.label}</h2></div>
        {hasPeriodFilter(page) && <PeriodToolbar period={period} years={[...new Set([2026, period.year, ...session.transactions.map((tx) => Number(tx.date.slice(0, 4)))])].sort((a, b) => b - a)} onChange={(next) => { setPeriod(next); setDeleting(null); setNotice(''); }} disabled={savingBusy || needsRefresh} onAdd={() => {
          setDeleting(null);
          setEditing({ id: '', date: `${period.year}-${String(period.month === 'ALL' ? 10 : period.month).padStart(2, '0')}-01`, book: page === 'STUDIO' ? 'STUDIO' : 'HOUSE', type: 'EXPENSE', category: '', description: '', fromAccount: '', toAccount: '', amount: 0 });
        }} />}
      </header>
      <section className={`page ${['ALL','HOUSE','STUDIO'].includes(page)?'dashboard-page':''}`}>
      {notice && <p role="status">{notice}</p>}
      {live && needsRefresh && <button className="btn ghost" disabled={savingBusy} onClick={refreshLiveData}>{savingBusy ? 'Memproses…' : 'Muat ulang data'}</button>}
      {editing && <TransactionForm key={editing.id || 'new'} initial={editing} categories={session.categories} accountDefinitions={session.accounts} busy={savingBusy || needsRefresh} onSave={saveTransaction} onCancel={() => setEditing(null)} />}
      {deleting && <DeleteConfirmation name={deleting.description} description="Menghapus transaksi akan mengubah perhitungan saldo dan laporan. Pembayaran tagihan/Saving terkait dapat berubah status." live={live} busy={savingBusy || needsRefresh} onCancel={() => setDeleting(null)} onConfirm={deleteTransaction} />}

      {page === 'savings' ? <Savings key={`${period.year}-${period.month}`} session={session} period={period} onChange={setSession} busy={savingBusy || needsRefresh} onDeleteSaving={live ? (id) => runLiveOperation(() => financeService.deleteRecord('deleteSaving', id), 'Alokasi Saving asli', 'delete') : undefined} onLoadSaving={live ? financeService.loadSaving : undefined} onSaveSaving={live ? (plan) => runLiveOperation(() => financeService.saveSaving(plan), 'Alokasi Saving asli') : undefined} onTransferSaving={live ? (id, amount, month, year) => runLiveOperation(() => financeService.transferSaving(id, amount, month, year), 'Transfer Saving asli') : undefined} /> : page === 'accounts' ? <Accounts session={session} /> : page === 'categories' ? <Categories session={session} onChange={setSession} busy={savingBusy || needsRefresh} onDeleteCategory={live ? (id) => runLiveOperation(() => financeService.deleteRecord('deleteCategory', id), 'Kategori asli', 'delete') : undefined} onSaveCategory={live ? (category) => runLiveOperation(() => financeService.saveCategory(category), 'Kategori asli') : undefined} /> : page === 'routines' ? <Routines key={`${period.year}-${period.month}`} session={session} period={period} onChange={setSession} busy={savingBusy || needsRefresh} onDeleteRoutine={live ? (id) => runLiveOperation(() => financeService.deleteRecord('deleteRoutine', id), 'Tagihan asli', 'delete') : undefined} onSaveRoutine={live ? (routine) => runLiveOperation(() => financeService.saveRoutine(routine), 'Tagihan asli') : undefined} onPayRoutine={live ? (id, month, year) => runLiveOperation(() => financeService.payRoutine(id, month, year), 'Pembayaran tagihan asli') : undefined} /> : page === 'profile' ? <Profile key={session.user.id} user={session.user} live={live} busy={savingBusy || needsRefresh} onSave={live ? (user) => runLiveOperation(() => financeService.updateProfile(user, user.photo !== session.user.photo), 'Profil asli') : (user) => setSession({ ...session, user })} /> : page === 'transactions' ? <article className="panel"><div className="panel-head wrap"><div><p className="eyebrow">DATABASE</p><h3>Semua Transaksi</h3></div><div className="search-row"><input aria-label="Cari transaksi" value={search} onChange={(event)=>setSearch(event.target.value)} placeholder="Cari transaksi..."/><select className="compact-select" aria-label="Buku transaksi" value={book} onChange={(event)=>setBook(event.target.value as BookFilter)}><option value="ALL">Semua Buku</option><option value="HOUSE">Rumah Tangga</option><option value="STUDIO">AR Studio</option></select><select className="compact-select" aria-label="Jenis transaksi" value={typeFilter} onChange={(event)=>setTypeFilter(event.target.value as TransactionType|'ALL')}><option value="ALL">Semua Jenis</option><option value="INCOME">Pemasukan</option><option value="EXPENSE">Pengeluaran</option><option value="TRANSFER">Transfer</option><option value="PRIVE">Prive</option></select></div></div><TransactionTable transactions={transactions} onEdit={(tx) => { if (savingBusy || needsRefresh) return; setDeleting(null); setEditing(tx); }} onDelete={live && session.user.role !== 'ADMIN' ? undefined : (tx) => { if (savingBusy || needsRefresh) return; setEditing(null); setDeleting(tx); }} /></article> : <Dashboard transactions={transactions} allTransactions={session.transactions} categories={session.categories} accounts={session.accounts} book={page} year={period.year} onShowTransactions={()=>{setPage('transactions');setSearch('');setBook('ALL');}} />}
      </section>
    </main>
  </div>;
}
