import type { FinanceSession, Routine, Transaction, User, Category, Period, SavingPlan, SavingSummary } from '../domain/types';
import { deletionPayload } from './deletionPayload';
import type { DeleteAction } from './deletionPayload';
import { parseSavingData } from './savingData';
import { categoryPayload } from './categoryPayload';
import { profilePayload } from './profilePayload';
import { bridgeRequest } from './bridge';
import { parseLiveSession } from './liveSession';
import { LIVE_API_URL } from './config';
import { demoTransactions } from '../data/demo';

// Kontrak yang akan digunakan adapter Apps Script pada tahap integrasi.
export interface FinanceService {
  enterDemo(): Promise<FinanceSession>;
  login(username: string, password: string): Promise<FinanceSession>;
  logout(): Promise<void>;
  checkConnection(): Promise<void>;
  clearSession(): void;
  refresh(): Promise<FinanceSession>;
  saveTransaction(transaction: Transaction): Promise<void>;
  saveRoutine(routine: Routine): Promise<void>;
  payRoutine(id: string, month: number, year: number): Promise<void>;
  updateProfile(user: User, photoChanged: boolean): Promise<void>;
  saveCategory(category: Category): Promise<void>;
  deleteRecord(action: DeleteAction, id: string): Promise<void>;
  loadSaving(period: Period): Promise<SavingSummary>;
  saveSaving(plan: SavingPlan): Promise<void>;
  transferSaving(id: string, amount: number, month: number, year: number): Promise<void>;
}

let liveToken = '';
let liveRole: User['role'] = 'USER';

export const financeService: FinanceService = {
  async enterDemo() {
    liveToken = ''; liveRole = 'USER';
    return {
      mode: 'demo',
      user: { id: 'DEMO', username: 'contoh', name: 'Pengguna Contoh', role: 'USER' },
      savings: [{ id: 'saving-demo', name: 'Dana cadangan contoh', percent: 20, fromAccount: 'Rumah · Bank', toAccount: 'Rumah · Tunai', active: true }],
      accounts: [
        { id: 'a1', book: 'HOUSE', name: 'Rumah · Bank', openingBalance: 0 },
        { id: 'a2', book: 'HOUSE', name: 'Rumah · Tunai', openingBalance: 0 },
        { id: 'a3', book: 'STUDIO', name: 'Studio · Bank', openingBalance: 0 },
        { id: 'a4', book: 'STUDIO', name: 'Studio · Tunai', openingBalance: 0 },
      ],
      categories: [
        { id: 'c1', book: 'HOUSE', type: 'INCOME', name: 'Gaji', color: '#16a34a', active: true },
        { id: 'c2', book: 'HOUSE', type: 'EXPENSE', name: 'Belanja dapur', color: '#f59e0b', active: true },
        { id: 'c3', book: 'HOUSE', type: 'EXPENSE', name: 'Tagihan rumah', color: '#2563eb', active: true },
        { id: 'c4', book: 'STUDIO', type: 'INCOME', name: 'Layanan', color: '#16a34a', active: true },
        { id: 'c5', book: 'STUDIO', type: 'EXPENSE', name: 'Operasional', color: '#f59e0b', active: true },
        { id: 'c6', book: 'HOUSE', type: 'TRANSFER', name: 'Transfer', color: '#8b5cf6', active: true },
        { id: 'c7', book: 'STUDIO', type: 'TRANSFER', name: 'Transfer', color: '#8b5cf6', active: true },
        { id: 'c8', book: 'STUDIO', type: 'PRIVE', name: 'Prive', color: '#ef4444', active: true },
      ],
      routines: [
        { id: 'RUT-DEMO-1', description: 'Contoh listrik', category: 'Tagihan rumah', amount: 350000, dueDay: 20, paymentMode: 'ONLINE', fromAccount: 'Rumah · Bank', active: true },
        { id: 'RUT-DEMO-2', description: 'Contoh belanja rutin', category: 'Belanja dapur', amount: 500000, dueDay: 5, paymentMode: 'CASH_ATM', fromAccount: 'Rumah · Tunai', active: true },
      ],
      transactions: demoTransactions.map((transaction) => ({ ...transaction })),
    };
  },
  async login(username, password) {
    const response = await bridgeRequest(LIVE_API_URL, 'login', '', { username, password });
    if (!response || typeof response !== 'object' || !('token' in response) || typeof response.token !== 'string' || !response.token) throw new Error('Token login dari backend tidak tersedia.');
    const token = response.token;
    try {
      // Tanpa year: backend mengembalikan seluruh transaksi untuk saldo yang benar.
      const session = parseLiveSession(await bridgeRequest(LIVE_API_URL, 'initialData', token, { book: 'ALL', month: 'ALL' }));
      liveToken = token; liveRole = session.user.role;
      return session;
    } catch (error) {
      try { await bridgeRequest(LIVE_API_URL, 'logout', token); } catch { /* Sesi lokal tidak diaktifkan. */ }
      throw error;
    }
  },
  async refresh() {
    if (!liveToken) throw new Error('Silakan login kembali.');
    const session = parseLiveSession(await bridgeRequest(LIVE_API_URL, 'initialData', liveToken, { book: 'ALL', month: 'ALL' }));
    liveRole = session.user.role;
    return session;
  },
  async saveTransaction(transaction) {
    if (!liveToken) throw new Error('Silakan login kembali.');
    await bridgeRequest(LIVE_API_URL, transaction.id ? 'updateTransaction' : 'addTransaction', liveToken, { ...transaction });
  },
  async saveRoutine(routine) {
    if (!liveToken) throw new Error('Silakan login kembali.');
    await bridgeRequest(LIVE_API_URL, 'saveRoutine', liveToken, { ...routine });
  },
  async payRoutine(id, month, year) {
    if (!liveToken) throw new Error('Silakan login kembali.');
    await bridgeRequest(LIVE_API_URL, 'payRoutine', liveToken, { id, month, year });
  },
  async updateProfile(user, photoChanged) {
    if (!liveToken) throw new Error('Silakan login kembali.');
    await bridgeRequest(LIVE_API_URL, 'updateProfile', liveToken, profilePayload(user, photoChanged));
  },
  async saveCategory(category) {
    if (!liveToken) throw new Error('Silakan login kembali.');
    const payload = categoryPayload(category, liveRole);
    try { await bridgeRequest(LIVE_API_URL, 'saveCategory', liveToken, payload); }
    catch (error) {
      if (error instanceof Error && /action tidak dikenal/i.test(error.message)) throw new Error('Deployment Apps Script belum mendukung pengelolaan kategori. Versi backend perlu diselaraskan.');
      throw error;
    }
  },
  async loadSaving(period) {
    if (!liveToken) throw new Error('Silakan login kembali.');
    const data = await bridgeRequest(LIVE_API_URL, 'sync', liveToken, { book: 'ALL', ...period });
    if (!data || typeof data !== 'object' || !('savings' in data)) throw new Error('Backend belum menyediakan data Saving.');
    return parseSavingData(data.savings);
  },
  async saveSaving(plan) {
    if (!liveToken) throw new Error('Silakan login kembali.');
    await bridgeRequest(LIVE_API_URL, 'saveSaving', liveToken, { ...plan });
  },
  async transferSaving(id, amount, month, year) {
    if (!liveToken) throw new Error('Silakan login kembali.');
    await bridgeRequest(LIVE_API_URL, 'transferSaving', liveToken, { id, amount, month, year });
  },
  async deleteRecord(action, id) {
    if (!liveToken) throw new Error('Silakan login kembali.');
    const request = deletionPayload(action, id, liveRole);
    await bridgeRequest(LIVE_API_URL, request.action, liveToken, request.data);
  },
  clearSession() { liveToken = ''; liveRole = 'USER'; },
  async checkConnection() {
    try {
      await bridgeRequest(LIVE_API_URL, 'session', '');
      throw new Error('Backend tidak menolak sesi kosong. Perlu pemeriksaan autentikasi.');
    } catch (error) {
      if (error instanceof Error && /session.*(tidak|tersedia|ditemukan)|silakan login|unauthorized/i.test(error.message)) return;
      throw error;
    }
  },
  async logout() {
    const token = liveToken; liveToken = ''; liveRole = 'USER';
    if (token) await bridgeRequest(LIVE_API_URL, 'logout', token);
  },
};
