export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, idx);
  return `${value >= 10 || idx === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[idx]}`;
}

export function getExtension(filename: string, mimeType: string): string {
  const dotIdx = filename.lastIndexOf('.');
  if (dotIdx !== -1 && dotIdx < filename.length - 1) {
    return filename.slice(dotIdx + 1).toLowerCase();
  }
  const sub = mimeType.split('/')[1];
  if (sub) {
    return sub.replace('jpeg', 'jpg').toLowerCase();
  }
  return 'img';
}

export function formatDimensions(width: number, height: number): string {
  return `${width.toLocaleString()} × ${height.toLocaleString()}`;
}

export const SUPPORTED_EXTENSIONS = ['png', 'jpg', 'jpeg', 'webp', 'avif', 'heic', 'heif'] as const;

export const FILE_ACCEPT_ATTR =
  '.png,.jpg,.jpeg,.webp,.avif,.heic,.heif,image/png,image/jpeg,image/webp,image/avif,image/heic,image/heif';

export function isHeicLike(file: File): boolean {
  const ext = getExtension(file.name, file.type);
  if (ext === 'heic' || ext === 'heif') return true;
  const type = file.type.toLowerCase();
  return type === 'image/heic' || type === 'image/heif' || type === 'image/heic-sequence' || type === 'image/heif-sequence';
}

export function isSupportedImageFile(file: File): boolean {
  const ext = getExtension(file.name, file.type);
  if ((SUPPORTED_EXTENSIONS as readonly string[]).includes(ext)) return true;
  const type = file.type.toLowerCase();
  return [
    'image/png',
    'image/jpeg',
    'image/webp',
    'image/avif',
    'image/heic',
    'image/heif',
    'image/heic-sequence',
    'image/heif-sequence',
  ].includes(type);
}
