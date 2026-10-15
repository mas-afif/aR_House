import type { BookFilter, Transaction } from './types.ts';
import { filterTransactions, summarize } from './finance.ts';

export const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export function annualTrend(transactions: Transaction[], book: BookFilter, year: number) {
  return monthLabels.map((label, index) => ({ label, ...summarize(filterTransactions(transactions, book, { month: index + 1, year })) }));
}

export function expenseCategories(transactions: Transaction[]) {
  const totals = new Map<string, number>();
  for (const tx of transactions) if (tx.type === 'EXPENSE') totals.set(tx.category, (totals.get(tx.category) ?? 0) + tx.amount);
  return [...totals].map(([name, amount]) => ({ name, amount })).sort((a, b) => b.amount - a.amount);
}
