import { Product } from '../data/lumeaData';

export interface SkinScanRecommendation {
  productId: string;
  name: string;
  matchPercent: number;
  reason: string;
}

export interface SkinScanResult {
  faceDetected: boolean;
  overallScore: number;
  profileKey: 'combo' | 'oily' | 'dry' | 'tan';
  skinType: string;
  summary: string;
  routineTip: string;
  concerns: string[];
  metrics: {
    hydration: number;
    clarity: number;
    barrier: number;
    radiance: number;
  };
  recommendedProducts: SkinScanRecommendation[];
}

export async function fileToCompressedJpeg(
  file: File
): Promise<{ dataUrl: string; base64: string; mimeType: string }> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read selected photo.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Could not decode image file.'));
    el.src = rawDataUrl;
  });

  const maxDim = 960;
  let { width, height } = img;
  if (width > maxDim || height > maxDim) {
    if (width >= height) {
      height = Math.round((height * maxDim) / width);
      width = maxDim;
    } else {
      width = Math.round((width * maxDim) / height);
      height = maxDim;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    const fallbackBase64 = rawDataUrl.split(',')[1] || '';
    return { dataUrl: rawDataUrl, base64: fallbackBase64, mimeType: file.type || 'image/jpeg' };
  }
  ctx.drawImage(img, 0, 0, width, height);
  const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
  return {
    dataUrl,
    base64: dataUrl.split(',')[1] || '',
    mimeType: 'image/jpeg',
  };
}

export function captureVideoFrameJpeg(
  video: HTMLVideoElement
): { dataUrl: string; base64: string; mimeType: string } {
  const vw = video.videoWidth || 640;
  const vh = video.videoHeight || 480;
  const maxDim = 960;
  let width = vw;
  let height = vh;
  if (width > maxDim || height > maxDim) {
    if (width >= height) {
      height = Math.round((height * maxDim) / width);
      width = maxDim;
    } else {
      width = Math.round((width * maxDim) / height);
      height = maxDim;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Camera capture canvas unavailable.');
  ctx.drawImage(video, 0, 0, width, height);
  const dataUrl = canvas.toDataURL('image/jpeg', 0.86);
  return {
    dataUrl,
    base64: dataUrl.split(',')[1] || '',
    mimeType: 'image/jpeg',
  };
}

export async function analyzeFaceWithAI(params: {
  imageBase64: string;
  mimeType: string;
  products: Product[];
}): Promise<SkinScanResult> {
  const catalog = params.products.slice(0, 28).map((p) => ({
    id: p.id,
    name: p.name,
    category: p.collectionTitle || p.category,
    price: p.price,
    subtitle: p.subtitle,
  }));

  const response = await fetch('/api/skin-scan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      imageBase64: params.imageBase64,
      mimeType: params.mimeType,
      catalog,
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || `AI Skin Scan failed (${response.status})`);
  }

  return data as SkinScanResult;
}
