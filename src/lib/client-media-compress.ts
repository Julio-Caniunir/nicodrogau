import { isVideoFileName } from '@/lib/media';

const MAX_IMAGE_DIM = 1600;
const IMAGE_QUALITY = 0.82;

const MAX_VIDEO_DIM = 1280;
const VIDEO_BITRATE = 1_600_000; // ~1.6 Mbps (excelente calidad móvil y muy liviano)
const AUDIO_BITRATE = 96_000;
const VIDEO_COMPRESS_THRESHOLD = 2.5 * 1024 * 1024; // Solo recomprimir videos > 2.5 MB
const VIDEO_MAX_DURATION_SEC = 45; // Evita congelar el navegador en clips muy largos

function replaceExt(fileName: string, newExt: string): string {
  const base = fileName.replace(/\.[^/.]+$/, '') || 'media';
  return `${base}${newExt}`;
}

export async function compressImageToWebp(file: File): Promise<File> {
  if (typeof window === 'undefined') return file;
  try {
    const objectUrl = URL.createObjectURL(file);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('No se pudo leer la imagen.'));
        el.src = objectUrl;
      });

      const origW = img.naturalWidth || img.width;
      const origH = img.naturalHeight || img.height;
      if (!origW || !origH) return file;

      const scale = Math.min(1, MAX_IMAGE_DIM / Math.max(origW, origH));
      const targetW = Math.max(1, Math.round(origW * scale));
      const targetH = Math.max(1, Math.round(origH * scale));

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return file;

      ctx.drawImage(img, 0, 0, targetW, targetH);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/webp', IMAGE_QUALITY)
      );
      if (!blob || blob.size === 0) return file;

      // Solo reemplazamos si realmente bajó de tamaño (o si era demasiado grande)
      if (blob.size >= file.size && file.type === 'image/webp') {
        return file;
      }
      if (blob.size >= file.size) {
        return file;
      }

      return new File([blob], replaceExt(file.name, '.webp'), {
        type: 'image/webp',
        lastModified: Date.now(),
      });
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  } catch {
    return file;
  }
}

function pickSupportedVideoMime(): { mimeType: string; ext: string } | null {
  if (typeof MediaRecorder === 'undefined') return null;
  const candidates = [
    { mimeType: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', ext: '.mp4' },
    { mimeType: 'video/mp4', ext: '.mp4' },
    { mimeType: 'video/webm;codecs=vp8,opus', ext: '.webm' },
    { mimeType: 'video/webm;codecs=vp9,opus', ext: '.webm' },
    { mimeType: 'video/webm', ext: '.webm' },
  ];
  for (const c of candidates) {
    if (MediaRecorder.isTypeSupported(c.mimeType)) return c;
  }
  return null;
}

export async function compressVideoInBrowser(
  file: File,
  onProgress?: (pct: number) => void
): Promise<File> {
  if (typeof window === 'undefined' || file.size <= VIDEO_COMPRESS_THRESHOLD) {
    return file;
  }
  const chosen = pickSupportedVideoMime();
  if (!chosen) return file;

  const video = document.createElement('video');
  const hasCapture =
    typeof (video as HTMLVideoElement & { captureStream?: () => MediaStream }).captureStream ===
    'function';
  if (!hasCapture) return file;

  const objectUrl = URL.createObjectURL(file);
  video.src = objectUrl;
  video.muted = false;
  video.volume = 0;
  video.playsInline = true;
  video.preload = 'auto';
  video.style.position = 'fixed';
  video.style.left = '-9999px';
  video.style.width = '1px';
  video.style.height = '1px';
  video.style.opacity = '0';
  document.body.appendChild(video);

  try {
    await new Promise<void>((resolve, reject) => {
      const timer = window.setTimeout(() => reject(new Error('timeout')), 10000);
      video.onloadedmetadata = () => {
        window.clearTimeout(timer);
        resolve();
      };
      video.onerror = () => {
        window.clearTimeout(timer);
        reject(new Error('metadata'));
      };
    });

    const duration = video.duration;
    if (!Number.isFinite(duration) || duration <= 0 || duration > VIDEO_MAX_DURATION_SEC) {
      return file;
    }

    const origW = video.videoWidth;
    const origH = video.videoHeight;
    if (!origW || !origH) return file;

    const scale = Math.min(1, MAX_VIDEO_DIM / Math.max(origW, origH));
    // Asegurar dimensiones pares para codecs H.264/VP8
    const targetW = Math.max(2, Math.round((origW * scale) / 2) * 2);
    const targetH = Math.max(2, Math.round((origH * scale) / 2) * 2);

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;

    const canvasStream = canvas.captureStream(24);
    const videoStream = (
      video as HTMLVideoElement & { captureStream: () => MediaStream }
    ).captureStream();
    for (const audioTrack of videoStream.getAudioTracks()) {
      canvasStream.addTrack(audioTrack);
    }

    const chunks: BlobPart[] = [];
    const recorder = new MediaRecorder(canvasStream, {
      mimeType: chosen.mimeType,
      videoBitsPerSecond: VIDEO_BITRATE,
      audioBitsPerSecond: AUDIO_BITRATE,
    });

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    const donePromise = new Promise<Blob>((resolve, reject) => {
      recorder.onstop = () => resolve(new Blob(chunks, { type: chosen.mimeType.split(';')[0] }));
      recorder.onerror = () => reject(new Error('recorder'));
    });

    let rafId = 0;
    const drawFrame = () => {
      if (video.ended || video.paused) return;
      ctx.drawImage(video, 0, 0, targetW, targetH);
      if (onProgress && duration > 0) {
        onProgress(Math.min(99, Math.round((video.currentTime / duration) * 100)));
      }
      rafId = window.requestAnimationFrame(drawFrame);
    };

    // Unmute inside capture path while keeping element silent via AudioContext? Volume 0 avoids speaker sound.
    recorder.start(250);
    await video.play();
    drawFrame();

    await new Promise<void>((resolve) => {
      const hardStop = window.setTimeout(() => resolve(), (VIDEO_MAX_DURATION_SEC + 10) * 1000);
      video.onended = () => {
        window.clearTimeout(hardStop);
        resolve();
      };
    });

    window.cancelAnimationFrame(rafId);
    if (recorder.state !== 'inactive') {
      recorder.stop();
    }
    const blob = await donePromise;
    onProgress?.(100);

    if (!blob || blob.size === 0 || blob.size >= file.size) {
      return file;
    }

    return new File([blob], replaceExt(file.name, chosen.ext), {
      type: chosen.mimeType.split(';')[0],
      lastModified: Date.now(),
    });
  } catch {
    return file;
  } finally {
    video.pause();
    video.remove();
    URL.revokeObjectURL(objectUrl);
  }
}

export async function optimizeMediaFile(
  file: File,
  onStatus?: (label: string) => void
): Promise<{ file: File; savedBytes: number }> {
  const originalSize = file.size;
  if (isVideoFileName(file.name) || file.type.startsWith('video/')) {
    if (file.size <= VIDEO_COMPRESS_THRESHOLD) {
      return { file, savedBytes: 0 };
    }
    onStatus?.(`Optimizando video ${file.name}...`);
    const optimized = await compressVideoInBrowser(file, (pct) => {
      onStatus?.(`Optimizando video... ${pct}%`);
    });
    return { file: optimized, savedBytes: Math.max(0, originalSize - optimized.size) };
  }

  onStatus?.(`Optimizando foto...`);
  const optimized = await compressImageToWebp(file);
  return { file: optimized, savedBytes: Math.max(0, originalSize - optimized.size) };
}
