import type { BookFilter, Period, Transaction } from './types.ts';

export function filterTransactions(transactions: Transaction[], book: BookFilter, period: Period) {
  return transactions.filter((transaction) => {
    const [year, month] = transaction.date.split('-').map(Number);
    return (book === 'ALL' || transaction.book === book)
      && year === period.year
      && (period.month === 'ALL' || month === period.month);
  });
}

export function summarize(transactions: Transaction[]) {
  const income = transactions.filter((tx) => tx.type === 'INCOME').reduce((sum, tx) => sum + tx.amount, 0);
  const expense = transactions.filter((tx) => tx.type === 'EXPENSE').reduce((sum, tx) => sum + tx.amount, 0);
  // Sama dengan summary backend lama: transfer dan prive tidak masuk income/expense.
  return { income, expense, net: income - expense };
}

export const rupiah = (amount: number) => new Intl.NumberFormat('id-ID', {
  style: 'currency', currency: 'IDR', maximumFractionDigits: 0,
}).format(amount);

export const typeLabels = {
  INCOME: 'Pemasukan', EXPENSE: 'Pengeluaran', TRANSFER: 'Transfer', PRIVE: 'Prive',
};

export function validateTransaction(tx: Transaction, accountNames?: string[]): string | null {
  if (!tx.description.trim() || !tx.category.trim()) return 'Uraian dan kategori wajib diisi.';
  if (!Number.isFinite(tx.amount) || tx.amount <= 0) return 'Nominal harus lebih dari nol.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tx.date) || Number.isNaN(Date.parse(tx.date)) || new Date(tx.date).toISOString().slice(0, 10) !== tx.date) return 'Tanggal tidak valid.';
  if (!['HOUSE', 'STUDIO'].includes(tx.book) || !['INCOME', 'EXPENSE', 'TRANSFER', 'PRIVE'].includes(tx.type)) return 'Buku atau jenis tidak valid.';
  if (tx.type === 'PRIVE' && tx.book !== 'STUDIO') return 'Prive hanya untuk buku Studio.';
  const accounts = accountNames ?? (tx.book === 'HOUSE' ? ['Rumah · Bank', 'Rumah · Tunai'] : ['Studio · Bank', 'Studio · Tunai']);
  if (tx.type !== 'INCOME' && !accounts.includes(tx.fromAccount)) return 'Pilih akun asal sesuai buku.';
  if (['INCOME', 'TRANSFER'].includes(tx.type) && !accounts.includes(tx.toAccount)) return 'Pilih akun tujuan sesuai buku.';
  if (tx.type === 'TRANSFER' && tx.fromAccount === tx.toAccount) return 'Akun asal dan tujuan harus berbeda.';
  return null;
}

export const dateID = (value: string) => value ? new Intl.DateTimeFormat('id-ID', {day:'2-digit', month:'short', year:'numeric'}).format(new Date(value+'T00:00:00')) : '-';
