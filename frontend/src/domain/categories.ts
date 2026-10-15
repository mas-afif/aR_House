import type { Category, FinanceSession } from './types.ts';

export function saveCategory(session: FinanceSession, category: Category): FinanceSession {
  const name = category.name.trim();
  if (!name) throw new Error('Nama kategori wajib diisi.');
  if (!/^#[0-9a-f]{6}$/i.test(category.color)) throw new Error('Warna harus berupa kode hex enam digit.');
  if (session.categories.some((item) => item.id !== category.id && item.book === category.book && item.type === category.type && item.name.toLowerCase() === name.toLowerCase())) throw new Error('Kategori dengan nama tersebut sudah ada.');
  const old = session.categories.find((item) => item.id === category.id);
  if (old && (old.book !== category.book || old.type !== category.type)) throw new Error('Buku dan jenis kategori lama tidak dapat diubah.');
  const saved = { ...category, name };
  return {
    ...session,
    categories: old ? session.categories.map((item) => item.id === saved.id ? saved : item) : [...session.categories, saved],
    transactions: old ? session.transactions.map((tx) => tx.book === old.book && tx.type === old.type && tx.category === old.name ? { ...tx, category: name } : tx) : session.transactions,
    routines: old?.book === 'HOUSE' && old.type === 'EXPENSE' ? session.routines.map((routine) => routine.category === old.name ? { ...routine, category: name } : routine) : session.routines,
  };
}
