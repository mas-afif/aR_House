import type { Category, User } from '../domain/types.ts';

export function categoryPayload(category: Category, role: User['role']): Record<string, unknown> {
  if (role !== 'ADMIN') throw new Error('Hanya Admin yang dapat mengubah kategori.');
  if (!category.name.trim()) throw new Error('Nama kategori wajib diisi.');
  if (!/^#[0-9a-f]{6}$/i.test(category.color)) throw new Error('Kode warna tidak valid.');
  if (category.book === 'HOUSE' && category.type === 'PRIVE') throw new Error('Kategori Prive hanya untuk Studio.');
  return { id: category.id, book: category.book, type: category.type, name: category.name.trim(), color: category.color.toLowerCase(), active: category.active };
}
