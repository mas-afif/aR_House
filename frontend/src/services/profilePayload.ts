import type { User } from '../domain/types.ts';

export function profilePayload(user: User, photoChanged: boolean): Record<string, unknown> {
  const name = user.name.trim(), username = user.username.trim();
  if (!name || name.length > 80) throw new Error('Nama harus diisi dan maksimal 80 karakter.');
  if (!/^[a-zA-Z0-9_.-]{3,40}$/.test(username)) throw new Error('Username tidak valid.');
  const payload: Record<string, unknown> = { name, username };
  if (photoChanged) {
    const photo = user.photo ?? '';
    if (photo && (!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(photo) || photo.length > 47000)) throw new Error('Foto harus berupa hasil crop JPEG dan maksimal 47.000 karakter.');
    payload.photo = photo;
  }
  // Tidak pernah mengirim password, role, id, atau status pengguna.
  return payload;
}
