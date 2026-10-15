export function isSessionExpired(error: unknown): boolean {
  return error instanceof Error && (error.name === 'SessionExpiredError' || /session (tidak tersedia|tidak ditemukan|berakhir)|user tidak aktif|username berubah|silakan login (ulang|kembali)/i.test(error.message));
}

export function backendError(message: string): Error {
  const error = new Error(message);
  if (isSessionExpired(error)) error.name = 'SessionExpiredError';
  return error;
}
