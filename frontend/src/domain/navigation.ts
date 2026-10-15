import type { BookFilter } from './types.ts';

export const pages = [
  { id: 'ALL', label: 'Keseluruhan' },
  { id: 'STUDIO', label: 'AR Studio' },
  { id: 'HOUSE', label: 'Rumah Tangga' },
  { id: 'transactions', label: 'Transaksi' },
  { id: 'routines', label: 'Pengeluaran Rutin' },
  { id: 'savings', label: 'Saving / Tabungan' },
  { id: 'accounts', label: 'Akun & Saldo' },
  { id: 'categories', label: 'Kategori' },
  { id: 'profile', label: 'Profil' },
] as const;
export type Page = typeof pages[number]['id'];

export function selectedBook(page: Page, book: BookFilter): BookFilter {
  if (page === 'transactions') return book;
  if (page === 'HOUSE' || page === 'STUDIO') return page;
  return 'ALL';
}

export function hasPeriodFilter(page: Page) {
  return !['profile', 'categories', 'accounts'].includes(page);
}
