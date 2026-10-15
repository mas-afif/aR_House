import type { Transaction } from '../domain/types';

// Seluruh angka dan transaksi di file ini adalah data contoh, bukan data pengguna.
export const demoTransactions: Transaction[] = [
  { id: 'DEMO-1', date: '2026-10-01', book: 'HOUSE', type: 'INCOME', category: 'Gaji', description: 'Contoh pemasukan keluarga', fromAccount: '', toAccount: 'Rumah · Bank', amount: 8000000 },
  { id: 'DEMO-2', date: '2026-10-03', book: 'HOUSE', type: 'EXPENSE', category: 'Belanja dapur', description: 'Contoh belanja bulanan', fromAccount: 'Rumah · Bank', toAccount: '', amount: 1500000 },
  { id: 'DEMO-3', date: '2026-10-05', book: 'STUDIO', type: 'INCOME', category: 'Layanan', description: 'Contoh pembayaran proyek', fromAccount: '', toAccount: 'Studio · Bank', amount: 4000000 },
  { id: 'DEMO-4', date: '2026-10-08', book: 'STUDIO', type: 'EXPENSE', category: 'Operasional', description: 'Contoh biaya studio', fromAccount: 'Studio · Bank', toAccount: '', amount: 750000 },
  { id: 'DEMO-5', date: '2026-10-10', book: 'HOUSE', type: 'TRANSFER', category: 'Transfer', description: 'Contoh tarik tunai', fromAccount: 'Rumah · Bank', toAccount: 'Rumah · Tunai', amount: 500000 },
];
