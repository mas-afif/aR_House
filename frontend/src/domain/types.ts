export type Book = 'HOUSE' | 'STUDIO';
export type BookFilter = Book | 'ALL';
export type TransactionType = 'INCOME' | 'EXPENSE' | 'TRANSFER' | 'PRIVE';

// Nama properti mengikuti objek transaksi yang dikembalikan Apps Script.
export interface Transaction {
  id: string;
  date: string;
  book: Book;
  type: TransactionType;
  category: string;
  description: string;
  fromAccount: string;
  toAccount: string;
  amount: number;
  routineId?: string;
  savingId?: string;
  party?: string;
  method?: string;
  note?: string;
}

export interface Period {
  month: number | 'ALL';
  year: number;
}

export interface User {
  id: string;
  username: string;
  name: string;
  role: 'ADMIN' | 'USER';
  photo?: string;
}

export interface FinanceSession {
  mode?: 'demo' | 'live';
  user: User;
  transactions: Transaction[];
  routines: Routine[];
  accounts: Account[];
  categories: Category[];
  savings: SavingPlan[];
  savingsSupported?: boolean;
  savingsError?: string;
}

export interface Routine {
  id: string;
  description: string;
  category: string;
  amount: number;
  dueDay: number;
  note?: string;
  paymentMode: 'ONLINE' | 'CASH_ATM';
  fromAccount: string;
  active: boolean;
}

export interface Account {
  type?: string;
  id: string;
  book: Book;
  name: string;
  openingBalance: number;
  active?: boolean;
}

export interface Category {
  id: string;
  book: Book;
  type: TransactionType;
  name: string;
  color: string;
  active: boolean;
}

export interface SavingPlan {
  note?: string;
  id: string;
  name: string;
  percent: number;
  fromAccount: string;
  toAccount: string;
  active: boolean;
}

export interface SavingSummary {
  available: number;
  totalPercent: number;
  unallocated: number;
  plans: (SavingPlan & { target: number; transferred: number; remaining: number })[];
}
