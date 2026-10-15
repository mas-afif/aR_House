import type { FinanceSession, Period, SavingPlan, Transaction } from './types.ts';
import { filterTransactions, summarize } from './finance.ts';
import { calculateBalances } from './accounts.ts';

export function savingSummary(session: FinanceSession, period: Period) {
  const available = Math.max(0, summarize(filterTransactions(session.transactions, 'HOUSE', period)).net);
  const totalPercent = session.savings.filter((plan) => plan.active).reduce((sum, plan) => sum + plan.percent, 0);
  const transactions = filterTransactions(session.transactions, 'HOUSE', period);
  const plans = session.savings.map((plan) => {
    const target = plan.active ? Math.floor(available * plan.percent / 100) : 0;
    const transferred = transactions.filter((tx) => tx.type === 'TRANSFER' && tx.savingId === plan.id).reduce((sum, tx) => sum + tx.amount, 0);
    return { ...plan, target, transferred, remaining: Math.max(0, target - transferred) };
  });
  return { available, totalPercent, plans, unallocated: Math.max(0, available - plans.reduce((sum, plan) => sum + plan.target, 0)) };
}

export function saveSavingPlan(session: FinanceSession, plan: SavingPlan): FinanceSession {
  if (!plan.name.trim()) throw new Error('Nama alokasi wajib diisi.');
  if (!Number.isFinite(plan.percent) || plan.percent <= 0 || plan.percent > 100) throw new Error('Persentase harus lebih dari 0 hingga 100.');
  const accounts = session.accounts.filter((account) => account.book === 'HOUSE').map((account) => account.name);
  if (!accounts.includes(plan.fromAccount) || !accounts.includes(plan.toAccount) || plan.fromAccount === plan.toAccount) throw new Error('Pilih dua akun Rumah Tangga yang berbeda.');
  const total = session.savings.filter((item) => item.id !== plan.id && item.active).reduce((sum, item) => sum + item.percent, 0) + (plan.active ? plan.percent : 0);
  if (total > 100 + 1e-9) throw new Error('Total alokasi aktif tidak boleh melebihi 100%.');
  const saved = { ...plan, name: plan.name.trim() };
  return { ...session, savings: session.savings.some((item) => item.id === plan.id) ? session.savings.map((item) => item.id === plan.id ? saved : item) : [...session.savings, saved] };
}

export function createSavingTransfer(session: FinanceSession, planId: string, period: Period, amount: number, id: string): Transaction {
  if (period.month === 'ALL') throw new Error('Pilih satu bulan untuk transfer.');
  const plan = savingSummary(session, period).plans.find((item) => item.id === planId);
  if (!plan?.active) throw new Error('Alokasi tidak aktif atau tidak ditemukan.');
  if (!Number.isFinite(amount) || !Number.isInteger(amount) || amount <= 0 || amount > plan.remaining) throw new Error('Nominal harus berupa rupiah bulat dan tidak melebihi sisa target.');
  const balance = calculateBalances(session.accounts, session.transactions).find((account) => account.name === plan.fromAccount)?.balance ?? 0;
  if (amount > balance) throw new Error('Saldo akun asal tidak cukup.');
  return { id, savingId: plan.id, date: `${period.year}-${String(period.month).padStart(2, '0')}-01`, book: 'HOUSE', type: 'TRANSFER', category: 'Transfer', description: `Saving: ${plan.name}`, fromAccount: plan.fromAccount, toAccount: plan.toAccount, amount };
}
