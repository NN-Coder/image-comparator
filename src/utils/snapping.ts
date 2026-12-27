import type { SnapZone } from '../types/comparator';

export const SPLIT_DETENTS = [25, 50, 75] as const;

export function applyMagneticDetent(percent: number, disableSnap: boolean, threshold = 2.2): number {
  const clamped = Math.min(98, Math.max(2, percent));
  if (disableSnap) return clamped;

  for (const detent of SPLIT_DETENTS) {
    if (Math.abs(clamped - detent) <= threshold) {
      return detent;
    }
  }
  return clamped;
}

export function clampDividerPercent(percent: number, disableSnap: boolean): number {
  const clamped = Math.min(82, Math.max(18, percent));
  if (disableSnap) return clamped;
  for (const detent of SPLIT_DETENTS) {
    if (Math.abs(clamped - detent) <= 2.4) {
      return detent;
    }
  }
  return clamped;
}

export function detectSnapZone(clientX: number, clientY: number, rect: DOMRect): SnapZone {
  const rx = (clientX - rect.left) / Math.max(rect.width, 1);
  const ry = (clientY - rect.top) / Math.max(rect.height, 1);

  if (rx < 0 || rx > 1 || ry < 0 || ry > 1) return null;

  const edgeMargin = 0.24;
  if (rx < edgeMargin) return 'left';
  if (rx > 1 - edgeMargin) return 'right';
  if (ry < edgeMargin) return 'top';
  if (ry > 1 - edgeMargin) return 'bottom';
  return 'center';
}
