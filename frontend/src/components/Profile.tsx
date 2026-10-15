import { useRef, useState } from 'react';
import { PhotoEditor } from './PhotoEditor';
import type { User } from '../domain/types';

export function Profile({ user, onSave, live = false, busy = false }: { user: User; onSave: (user: User) => void | Promise<void>; live?: boolean; busy?: boolean }) {
  const upload = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(user.name);
  const [username, setUsername] = useState(user.username);
  const [photo, setPhoto] = useState(user.photo ?? '');
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  return <fieldset disabled={busy} className="feature-fields"><div className="profile-layout"><article className="panel profile-card"><div className="profile-photo-wrap">
      {photo ? <img className="profile-photo" src={photo} alt="Foto profil" /> : <div className="profile-photo profile-photo-initial" aria-label="Belum ada foto profil">{name.trim().charAt(0).toUpperCase() || 'A'}</div>}
      <button className="btn ghost" type="button" disabled={loading} onClick={()=>upload.current?.click()}>Ganti & Crop Foto</button><input ref={upload} className="profile-upload" aria-label="Unggah foto profil" type="file" accept="image/jpeg,image/png,image/webp" disabled={loading} onChange={async (event) => {
        const file = event.target.files?.[0]; event.target.value = ''; if (!file) return;
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { setMessage('Pilih foto JPEG, PNG, atau WebP.'); return; }
        if (file.size > 8 * 1024 * 1024) { setMessage('Ukuran file maksimal 8 MB.'); return; }
        setLoading(true); setMessage(''); setImage(null);
        const url = URL.createObjectURL(file);
        try {
          const loaded = new Image(); loaded.src = url; await loaded.decode();
          if (loaded.naturalWidth * loaded.naturalHeight > 40000000) throw new Error('Resolusi foto terlalu besar. Gunakan foto di bawah 40 megapiksel.');
          setImage(loaded);
        } catch (error) { setMessage(error instanceof Error ? `Foto tidak dapat dibuka: ${error.message}` : 'Foto tidak dapat dibuka.'); }
        finally { URL.revokeObjectURL(url); setLoading(false); }
      }} />
      {loading && <p role="status">Memuat foto…</p>}
      {photo && <button className="btn ghost" type="button" onClick={() => { setPhoto(''); setImage(null); setMessage('Foto dihapus dari pratinjau. Klik Simpan profil untuk menerapkan.'); }}>Hapus foto</button>}
    </div><div><p className="eyebrow">AKUN AKTIF</p><h3>{user.name||user.username}</h3><p className="muted">@{user.username}</p></div></article><article className="panel"><div className="panel-head"><div><p className="eyebrow">PENGATURAN</p><h3>Profil & Login</h3></div></div>
    {image && <PhotoEditor image={image} onCancel={() => setImage(null)} onUse={(result) => { setPhoto(result); setImage(null); setMessage('Crop siap. Klik Simpan profil untuk menerapkan.'); }} />}
    <form className="form-grid" onSubmit={async (event) => {
      event.preventDefault();
      if (busy || loading) return;
      if (image) { setMessage('Klik Pakai foto atau Batal crop sebelum menyimpan profil.'); return; }
      if (!name.trim() || !username.trim()) { setMessage('Nama dan username wajib diisi.'); return; }
      if (!/^[a-zA-Z0-9_.-]{3,40}$/.test(username.trim())) { setMessage('Username harus 3–40 karakter: huruf, angka, titik, garis bawah, atau tanda minus.'); return; }
      try {
        await onSave({ ...user, name: name.trim(), username: username.trim(), photo });
        setMessage(live ? 'Permintaan profil selesai. Periksa status sinkronisasi di atas.' : 'Profil contoh disimpan.');
      } catch (error) { setMessage(error instanceof Error ? error.message : 'Profil gagal disimpan.'); }
    }}>
      <label>Nama<input required maxLength={80} value={name} onChange={(event) => setName(event.target.value)} /></label>
      <label>Username<input required maxLength={40} value={username} onChange={(event) => setUsername(event.target.value)} /></label>
      <label className="span-2">Password baru<input type="password" disabled placeholder="Perubahan password belum diaktifkan" autoComplete="new-password" /></label>
      <div className="span-2 modal-actions"><button className="btn primary" disabled={loading}>{busy ? 'Menyimpan…' : 'Simpan profil'}</button></div>
    </form>{message && <p role="status">{message}</p>}</article></div></fieldset>;
}
