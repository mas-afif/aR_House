export function cropRectangle(width: number, height: number, zoom: number, horizontal: number, vertical: number) {
  if (![width, height, zoom, horizontal, vertical].every(Number.isFinite) || width <= 0 || height <= 0) throw new Error('Ukuran gambar tidak valid.');
  const size = Math.min(width, height) / Math.max(1, Math.min(3, zoom));
  const x = (width - size) * Math.max(0, Math.min(100, horizontal)) / 100;
  const y = (height - size) * Math.max(0, Math.min(100, vertical)) / 100;
  return { x, y, size };
}
