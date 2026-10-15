import type { Account, Transaction } from './types.ts';

export function calculateBalances(accounts: Account[], transactions: Transaction[]) {
  return accounts.map((account) => {
    let balance = account.openingBalance;
    for (const tx of transactions) {
      if (['EXPENSE', 'PRIVE', 'TRANSFER'].includes(tx.type) && tx.fromAccount === account.name) balance -= tx.amount;
      if (['INCOME', 'TRANSFER'].includes(tx.type) && tx.toAccount === account.name) balance += tx.amount;
    }
    return { ...account, balance };
  });
}
