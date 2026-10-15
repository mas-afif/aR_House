import type { Routine, Transaction } from './types.ts';

export function validateRoutine(routine: Routine, accountNames = ['Rumah · Bank', 'Rumah · Tunai']): string | null {
  if (!routine.description.trim() || !routine.category.trim()) return 'Nama dan kategori wajib diisi.';
  if (!Number.isFinite(routine.amount) || routine.amount <= 0) return 'Nominal harus lebih dari nol.';
  if (!Number.isInteger(routine.dueDay) || routine.dueDay < 1 || routine.dueDay > 31) return 'Tanggal jatuh tempo harus 1–31.';
  if (!accountNames.includes(routine.fromAccount)) return 'Akun pembayaran tidak valid.';
  return null;
}

export function isRoutinePaid(transactions: Transaction[], id: string, month: number, year: number) {
  const prefix = `${year}-${String(month).padStart(2, '0')}-`;
  return transactions.some((tx) => tx.routineId === id && tx.date.startsWith(prefix));
}

export function createRoutinePayment(routine: Routine, transactions: Transaction[], month: number, year: number, id: string, accountNames?: string[]): Transaction {
  const error = validateRoutine(routine, accountNames);
  if (error) throw new Error(error);
  if (!routine.active) throw new Error('Tagihan tidak aktif.');
  if (!Number.isInteger(month) || month < 1 || month > 12 || !Number.isInteger(year) || year < 1900 || year > 9999) throw new Error('Periode tidak valid.');
  if (isRoutinePaid(transactions, routine.id, month, year)) throw new Error('Tagihan sudah dibayar pada periode ini.');
  const day = Math.min(routine.dueDay, new Date(year, month, 0).getDate());
  return { id, routineId: routine.id, date: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`, book: 'HOUSE', type: 'EXPENSE', category: routine.category, description: routine.description, amount: routine.amount, fromAccount: routine.fromAccount, toAccount: '' };
}
