import { isSessionExpired } from './sessionErrors.ts';
import type { FinanceSession } from '../domain/types.ts';

export interface MutationGateway<T> {
  save: (transaction: T) => Promise<void>;
  refresh: () => Promise<FinanceSession>;
}
export type SaveResult =
  | { status: 'saved'; session: FinanceSession | null; message: string; authExpired?: boolean }
  | { status: 'uncertain'; session: null; message: string };

export async function saveAndRefresh<T>(transaction: T, gateway: MutationGateway<T>, label = 'Transaksi asli', operation: 'save' | 'delete' = 'save'): Promise<SaveResult> {
  try { await gateway.save(transaction); }
  catch (error) {
    if (error instanceof Error && error.name === 'BridgeTimeoutError') return {
      status: 'uncertain', session: null,
      message: operation === 'delete' ? `Respons hapus terputus; ${label.toLowerCase()} mungkin sudah dihapus. Muat ulang data dan periksa daftar sebelum mengulangi tindakan.` : `Respons simpan terputus; ${label.toLowerCase()} mungkin sudah tersimpan. Muat ulang data dan periksa daftar sebelum mengirim ulang.`,
    };
    throw error;
  }
  try { return { status: 'saved', session: await gateway.refresh(), message: `${label} ${operation === 'delete' ? 'dihapus' : 'disimpan'} dan data diperbarui.` }; }
  catch (error) { return { authExpired: isSessionExpired(error), status: 'saved', session: null, message: operation === 'delete' ? `${label} sudah dihapus, tetapi data belum berhasil dimuat ulang. Jangan ulangi tindakan; tekan Muat ulang data.` : `${label} sudah disimpan, tetapi data belum berhasil dimuat ulang. Jangan simpan ulang; tekan Muat ulang data.` }; }
}
