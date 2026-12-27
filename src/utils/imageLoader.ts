import type { ImageAsset, SlotId } from '../types/comparator';
import { getExtension, isHeicLike, isSupportedImageFile } from './format';
import { decodeHeicWithFallback } from './heicDecoder';

interface ProbeResult {
  width: number;
  height: number;
}

async function probeImageUrl(url: string): Promise<ProbeResult> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        resolve({ width: img.naturalWidth, height: img.naturalHeight });
      } else {
        reject(new Error('Image has invalid dimensions.'));
      }
    };
    img.onerror = () => reject(new Error('Browser could not decode image format natively.'));
    img.src = url;
  });
}

export interface LoadImageCallbacks {
  onHeicWarning?: () => void;
  onHeicConverting?: (fileName: string) => void;
}

export async function loadImageAsset(
  file: File,
  slot: SlotId,
  callbacks: LoadImageCallbacks = {}
): Promise<ImageAsset> {
  if (!isSupportedImageFile(file)) {
    throw new Error(
      `Unsupported format (${file.name || file.type || 'unknown'}). Use PNG, JPG, JPEG, WEBP, AVIF, HEIC, or HEIF.`
    );
  }

  const ext = getExtension(file.name, file.type);
  const originalUrl = URL.createObjectURL(file);

  // Attempt zero-copy native decode first (instant in Safari for HEIC, Chrome/FF/Edge for PNG/JPG/WEBP/AVIF)
  try {
    const dims = await probeImageUrl(originalUrl);
    return {
      id: crypto.randomUUID(),
      slot,
      originSlot: slot,
      url: originalUrl,
      name: file.name || `pasted-${slot.toUpperCase()}.${ext}`,
      mimeType: file.type || `image/${ext}`,
      extension: ext,
      size: file.size,
      width: dims.width,
      height: dims.height,
      convertedFromHeic: false,
    };
  } catch (nativeErr) {
    URL.revokeObjectURL(originalUrl);

    if (!isHeicLike(file)) {
      throw nativeErr instanceof Error
        ? nativeErr
        : new Error(`Could not decode ${file.name}. The file may be corrupted.`);
    }
  }

  // Fallback: lazy-load libheif WASM decoder via Web Worker
  callbacks.onHeicConverting?.(file.name || `image.${ext}`);
  const decodedBlob = await decodeHeicWithFallback(file, callbacks.onHeicWarning);
  const convertedUrl = URL.createObjectURL(decodedBlob);

  try {
    const dims = await probeImageUrl(convertedUrl);
    return {
      id: crypto.randomUUID(),
      slot,
      originSlot: slot,
      url: convertedUrl,
      name: file.name || `pasted-${slot.toUpperCase()}.${ext}`,
      mimeType: decodedBlob.type || 'image/png',
      extension: ext,
      size: file.size,
      width: dims.width,
      height: dims.height,
      convertedFromHeic: true,
    };
  } catch (err) {
    URL.revokeObjectURL(convertedUrl);
    throw err instanceof Error ? err : new Error('Decoded HEIC image could not be rendered.');
  }
}
