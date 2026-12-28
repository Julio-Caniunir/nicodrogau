export const MAX_MEDIA_BYTES = 15 * 1024 * 1024; // 15 MB por archivo (foto o video)
export const MAX_GALLERY_VIDEOS = 2; // Máximo 2 videos por rifa

export const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
export const VIDEO_EXTENSIONS = new Set(['.mp4', '.webm']);

export function isVideoUrl(url?: string | null): boolean {
  if (!url) return false;
  return /\.(mp4|webm)(\?|#|$)/i.test(url.trim());
}

export function isVideoFileName(fileName: string): boolean {
  const idx = fileName.lastIndexOf('.');
  if (idx === -1) return false;
  const ext = fileName.slice(idx).toLowerCase();
  return VIDEO_EXTENSIONS.has(ext);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
