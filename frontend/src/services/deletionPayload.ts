import type { User } from '../domain/types.ts';
export type DeleteAction = 'deleteTransaction' | 'deleteRoutine' | 'deleteCategory' | 'deleteSaving';
export function deletionPayload(action: DeleteAction, id: string, role: User['role']) {
  if (role !== 'ADMIN') throw new Error('Hanya Admin yang dapat menghapus data asli.');
  if (!['deleteTransaction', 'deleteRoutine', 'deleteCategory', 'deleteSaving'].includes(action)) throw new Error('Aksi hapus tidak valid.');
  if (!id.trim()) throw new Error('ID data wajib diisi.');
  return { action, data: { id: id.trim() } };
}
