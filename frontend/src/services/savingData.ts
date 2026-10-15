import type { SavingSummary } from '../domain/types.ts';

export function parseSavingData(value: unknown): SavingSummary {
  if (!value || typeof value !== 'object') throw new Error('Backend belum menyediakan data Saving.');
  const data = value as Record<string, unknown>;
  function amount(value: unknown): number {
    if (value == null || !Number.isFinite(Number(value))) throw new Error('Nominal Saving dari backend tidak valid.');
    return Number(value);
  }
  if (!Array.isArray(data.plans)) throw new Error('Daftar alokasi Saving tidak sesuai.');
  return { available: amount(data.baseAmount), totalPercent: amount(data.totalPercent), unallocated: amount(data.unallocated), plans: data.plans.map((value: unknown) => {
    if (!value || typeof value !== 'object') throw new Error('Alokasi Saving tidak valid.');
    const p = value as Record<string, unknown>;
    if (typeof p.id !== 'string' || typeof p.name !== 'string' || typeof p.fromAccount !== 'string' || typeof p.toAccount !== 'string') throw new Error('Alokasi Saving tidak lengkap.');
    return { id: p.id, name: p.name, fromAccount: p.fromAccount, toAccount: p.toAccount, percent: amount(p.percent), active: p.active === true, note: typeof p.note === 'string' ? p.note : '', target: amount(p.target), transferred: amount(p.transferred), remaining: amount(p.remaining) };
  }) };
}
