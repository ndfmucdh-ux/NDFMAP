/** Shared crop geometry: the image is centred in a square frame, then moved, rotated and zoomed. */
export const FRAME = 280;

export function baseScale(img, rotation) {
  const sideways = rotation % 180 !== 0;
  const w = sideways ? img.naturalHeight : img.naturalWidth;
  const h = sideways ? img.naturalWidth : img.naturalHeight;
  return FRAME / Math.min(w, h);
}

/** Renders the framed area to a square JPEG file. */
export function renderCrop(img, { x, y, zoom, rotation }, size = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const k = size / FRAME;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);
  ctx.translate(size / 2 + x * k, size / 2 + y * k);
  ctx.rotate((rotation * Math.PI) / 180);
  const s = baseScale(img, rotation) * zoom * k;
  ctx.scale(s, s);
  ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
  return new Promise(resolve => canvas.toBlob(blob => resolve(new File([blob], 'avatar.jpg', { type: 'image/jpeg' })), 'image/jpeg', 0.9));
}