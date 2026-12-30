export type PreparedPhoto = { file: File; preview: string };

const MAX_DIM = 1600;
const MAX_BYTES = 1.2 * 1024 * 1024;

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = (e) => { URL.revokeObjectURL(url); reject(e); };
    img.src = url;
  });
}

async function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('No se pudo procesar la imagen'))), type, quality);
  });
}

export async function preparePhoto(file: File): Promise<PreparedPhoto> {
  const img = await loadImage(file);
  let { width, height } = img;
  const scale = Math.min(1, MAX_DIM / Math.max(width, height));
  width = Math.round(width * scale);
  height = Math.round(height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas no disponible');
  ctx.drawImage(img, 0, 0, width, height);

  let blob = await canvasToBlob(canvas, 'image/webp', 0.82);
  if (blob.size > MAX_BYTES) blob = await canvasToBlob(canvas, 'image/webp', 0.72);
  if (blob.size > MAX_BYTES) blob = await canvasToBlob(canvas, 'image/jpeg', 0.78);

  const ext = blob.type === 'image/jpeg' ? 'jpg' : 'webp';
  const base = (file.name || 'foto').replace(/\.[^.]+$/, '').slice(0, 60) || 'foto';
  const out = new File([blob], `${base}.${ext}`, { type: blob.type });
  return { file: out, preview: URL.createObjectURL(out) };
}

export async function preparePhotos(files: FileList | File[]): Promise<PreparedPhoto[]> {
  const arr = Array.from(files);
  const out: PreparedPhoto[] = [];
  for (const f of arr) out.push(await preparePhoto(f));
  return out;
}
