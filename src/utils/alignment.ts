import type { CSSProperties } from 'react';
import type { FitMode, ImageAsset, SlotId } from '../types/comparator';

export interface AlignmentInfo {
  hasDifferentSizes: boolean;
  referenceSlot: SlotId | null;
  scaleFactorA: number;
  scaleFactorB: number;
  matchLabel: string | null;
}

export function getAlignmentInfo(
  a: ImageAsset | null,
  b: ImageAsset | null,
  matchScale: boolean
): AlignmentInfo {
  if (!a || !b) {
    return {
      hasDifferentSizes: false,
      referenceSlot: a ? 'a' : b ? 'b' : null,
      scaleFactorA: 1,
      scaleFactorB: 1,
      matchLabel: null,
    };
  }

  const hasDifferentSizes = a.width !== b.width || a.height !== b.height;
  if (!hasDifferentSizes) {
    return {
      hasDifferentSizes: false,
      referenceSlot: 'a',
      scaleFactorA: 1,
      scaleFactorB: 1,
      matchLabel: null,
    };
  }

  const areaA = a.width * a.height;
  const areaB = b.width * b.height;
  const referenceSlot: SlotId = areaA >= areaB ? 'a' : 'b';
  const ref = referenceSlot === 'a' ? a : b;

  const scaleFactorA = Math.min(ref.width / a.width, ref.height / a.height);
  const scaleFactorB = Math.min(ref.width / b.width, ref.height / b.height);

  if (!matchScale) {
    return {
      hasDifferentSizes: true,
      referenceSlot,
      scaleFactorA: 1,
      scaleFactorB: 1,
      matchLabel: 'Raw 1:1',
    };
  }

  const adjustedSlot = referenceSlot === 'a' ? 'B' : 'A';
  const factor = referenceSlot === 'a' ? scaleFactorB : scaleFactorA;
  const matchLabel =
    Math.abs(factor - 1) > 0.01
      ? `${adjustedSlot} ×${factor.toFixed(factor >= 10 ? 0 : 2)} matched`
      : 'Aspect matched';

  return {
    hasDifferentSizes: true,
    referenceSlot,
    scaleFactorA,
    scaleFactorB,
    matchLabel,
  };
}

/**
 * Computes explicit CSS width/height for an image so mismatched resolutions
 * always render at a coherent, comparable scale in Fit, Fill, and 1:1 modes.
 */
export function getImageRenderStyle(
  asset: ImageAsset,
  other: ImageAsset | null,
  fitMode: FitMode,
  matchScale: boolean,
  stageBounds?: { width: number; height: number } | null
): CSSProperties {
  if (fitMode === 'cover') {
    return {
      width: '100%',
      height: '100%',
      objectFit: 'cover',
    };
  }

  if (fitMode === 'contain') {
    // When both images are present in an overlay (stageBounds given),
    // lock them into a shared reference box so even different pixel dimensions
    // align identically across Fade, Curtain Wipe, and Difference modes.
    if (other && stageBounds && stageBounds.width > 0 && stageBounds.height > 0 && matchScale) {
      const areaSelf = asset.width * asset.height;
      const areaOther = other.width * other.height;
      const ref = areaSelf >= areaOther ? asset : other;
      const fitScale = Math.min(stageBounds.width / ref.width, stageBounds.height / ref.height);
      const boxW = ref.width * fitScale;
      const boxH = ref.height * fitScale;
      const selfScale = Math.min(boxW / asset.width, boxH / asset.height);
      return {
        width: `${Math.round(asset.width * selfScale)}px`,
        height: `${Math.round(asset.height * selfScale)}px`,
        objectFit: 'contain',
      };
    }

    return {
      width: '100%',
      height: '100%',
      objectFit: 'contain',
    };
  }

  // fitMode === 'actual' (1:1)
  if (!other || !matchScale) {
    return {
      width: `${asset.width}px`,
      height: `${asset.height}px`,
      maxWidth: 'none',
      maxHeight: 'none',
    };
  }

  const areaSelf = asset.width * asset.height;
  const areaOther = other.width * other.height;
  const ref = areaSelf >= areaOther ? asset : other;
  const factor = Math.min(ref.width / asset.width, ref.height / asset.height);

  return {
    width: `${Math.round(asset.width * factor)}px`,
    height: `${Math.round(asset.height * factor)}px`,
    maxWidth: 'none',
    maxHeight: 'none',
  };
}
