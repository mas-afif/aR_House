import { parseSavingData } from './savingData.ts';
import type { Account, Category, FinanceSession, Routine, Transaction, User } from '../domain/types.ts';

function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Format respons backend tidak sesuai.');
  return value as Record<string, unknown>;
}
function string(value: unknown): string { return value == null ? '' : String(value); }
function number(value: unknown): number {
  const n = Number(value ?? 0); if (!Number.isFinite(n)) throw new Error('Backend mengirim nominal yang tidak valid.'); return n;
}
function array(value: unknown): unknown[] { if (!Array.isArray(value)) throw new Error('Daftar data backend tidak sesuai.'); return value; }
function book(value: unknown): 'HOUSE' | 'STUDIO' {
  if (value !== 'HOUSE' && value !== 'STUDIO') throw new Error('Buku dari backend tidak dikenali.'); return value;
}
function transactionType(value: unknown): Transaction['type'] {
  if (value !== 'INCOME' && value !== 'EXPENSE' && value !== 'TRANSFER' && value !== 'PRIVE') throw new Error('Jenis transaksi dari backend tidak dikenali.'); return value;
}

export function parseLiveSession(response: unknown): FinanceSession {
  const data = object(response), userData = object(data.user), meta = object(data.meta);
  const user: User = { id: string(userData.id), username: string(userData.username), name: string(userData.name), role: userData.role === 'ADMIN' ? 'ADMIN' : 'USER', photo: string(userData.photo).startsWith('data:image/jpeg;base64,') ? string(userData.photo) : '' };
  if (!user.id || !user.username) throw new Error('Profil backend tidak lengkap.');
  const transactions: Transaction[] = array(object(data.transactions).transactions).map((value) => {
    const tx = object(value);
    return { id: string(tx.id), date: string(tx.date), book: book(tx.book), type: transactionType(tx.type), category: string(tx.category), description: string(tx.description), fromAccount: string(tx.fromAccount), toAccount: string(tx.toAccount), amount: number(tx.amount), party: string(tx.party), method: string(tx.method), note: string(tx.note), routineId: string(tx.routineId), savingId: string(tx.savingId) };
  });
  const accounts: Account[] = array(meta.accounts).map((value) => { const a = object(value); return { id: string(a.id), book: book(a.book), name: string(a.name), type: string(a.type), openingBalance: number(a.openingBalance), active: a.active !== false }; });
  const categories: Category[] = array(meta.categories).map((value) => { const c = object(value); return { id: string(c.id), book: book(c.book), type: transactionType(c.type), name: string(c.name), active: c.active === true, color: /^#[0-9a-f]{6}$/i.test(string(c.color)) ? string(c.color) : '#2563eb' }; });
  const routines: Routine[] = array(data.routines).map((value) => { const r = object(value); return { id: string(r.id), description: string(r.description), category: string(r.category), amount: number(r.amount), dueDay: number(r.dueDay), note: string(r.note), fromAccount: string(r.fromAccount), paymentMode: r.paymentMode === 'CASH_ATM' ? 'CASH_ATM' : 'ONLINE', active: r.active === true }; });
  let savings: FinanceSession['savings'] = [];
  let savingsSupported = false;
  let savingsError: string | undefined;
  if (data.savings) {
    try { savings = parseSavingData(data.savings).plans; savingsSupported = true; }
    catch { savingsError = 'Format Saving dari backend belum kompatibel. Fitur lain tetap tersedia.'; }
  }
  return { mode: 'live', user, transactions, accounts, categories, routines, savings, savingsSupported, savingsError };
}
