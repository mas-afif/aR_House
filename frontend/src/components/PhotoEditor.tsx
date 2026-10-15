import { useEffect, useRef, useState } from 'react';
import { LegacyModal } from './LegacyModal';
import { cropRectangle } from '../domain/photo';

export function PhotoEditor({ image, onUse, onCancel }: { image: HTMLImageElement; onUse: (photo: string) => void; onCancel: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [zoom, setZoom] = useState(1);
  const [horizontal, setHorizontal] = useState(50);
  const [vertical, setVertical] = useState(50);
  const [error, setError] = useState('');
  useEffect(() => {
    const context = canvas.current?.getContext('2d');
    if (!context) return;
    const crop = cropRectangle(image.naturalWidth, image.naturalHeight, zoom, horizontal, vertical);
    context.fillStyle = '#fff';
    context.fillRect(0, 0, 224, 224);
    context.drawImage(image, crop.x, crop.y, crop.size, crop.size, 0, 0, 224, 224);
  }, [image, zoom, horizontal, vertical]);

  function usePhoto() {
    if (!canvas.current) { setError('Pratinjau belum siap.'); return; }
    let photo = '';
    for (const quality of [0.8, 0.7, 0.6, 0.5, 0.4]) {
      photo = canvas.current.toDataURL('image/jpeg', quality);
      if (photo.length <= 47000) { onUse(photo); return; }
    }
    setError('Foto masih terlalu besar. Pilih gambar yang lebih sederhana.');
  }
  return <LegacyModal title="Crop Foto" eyebrow="FOTO PROFIL" onClose={onCancel}><div className="photo-editor">
    <canvas ref={canvas} width={224} height={224} role="img" aria-label="Pratinjau crop foto profil" />
    <label>Zoom foto<input type="range" min="1" max="3" step="0.01" value={zoom} onChange={(event) => setZoom(Number(event.target.value))} /></label>
    <label>Posisi horizontal<input type="range" min="0" max="100" value={horizontal} onChange={(event) => setHorizontal(Number(event.target.value))} /></label>
    <label>Posisi vertikal<input type="range" min="0" max="100" value={vertical} onChange={(event) => setVertical(Number(event.target.value))} /></label>
    {error && <p className="login-error" role="alert">{error}</p>}
    <div className="modal-actions"><button className="btn ghost" type="button" onClick={onCancel}>Batal crop</button><button className="btn primary" type="button" onClick={usePhoto}>Pakai foto</button></div>
  </div></LegacyModal>;
}
