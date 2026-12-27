import { useCallback, useRef, useState } from 'react';
import type { ViewportState } from '../types/comparator';

const MIN_SCALE = 0.25;
const MAX_SCALE = 12;

export function useViewportSync() {
  const [viewport, setViewport] = useState<ViewportState>({ scale: 1, x: 0, y: 0 });
  const isPanningRef = useRef(false);
  const startRef = useRef({ x: 0, y: 0, vx: 0, vy: 0 });

  const zoomBy = useCallback((factor: number) => {
    setViewport((prev) => {
      const nextScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, Number((prev.scale * factor).toFixed(4))));
      return { ...prev, scale: nextScale };
    });
  }, []);

  const resetViewport = useCallback(() => {
    setViewport({ scale: 1, x: 0, y: 0 });
  }, []);

  const handleWheel = useCallback((event: React.WheelEvent) => {
    event.preventDefault();
    const intensity = event.ctrlKey ? 0.012 : 0.0018;
    const delta = -event.deltaY * intensity;
    const factor = Math.exp(delta);

    setViewport((prev) => {
      const nextScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, prev.scale * factor));
      if (Math.abs(nextScale - 1) < 0.015 && Math.abs(prev.x) < 2 && Math.abs(prev.y) < 2) {
        return { scale: 1, x: 0, y: 0 };
      }
      return { ...prev, scale: nextScale };
    });
  }, []);

  const startPan = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (event.button !== 0) return;
      isPanningRef.current = true;
      startRef.current = {
        x: event.clientX,
        y: event.clientY,
        vx: viewport.x,
        vy: viewport.y,
      };
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    [viewport.x, viewport.y]
  );

  const movePan = useCallback((event: React.PointerEvent<HTMLElement>) => {
    if (!isPanningRef.current) return;
    const dx = event.clientX - startRef.current.x;
    const dy = event.clientY - startRef.current.y;
    setViewport((prev) => ({
      ...prev,
      x: startRef.current.vx + dx,
      y: startRef.current.vy + dy,
    }));
  }, []);

  const endPan = useCallback((event: React.PointerEvent<HTMLElement>) => {
    if (!isPanningRef.current) return;
    isPanningRef.current = false;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // Ignore if pointer capture was already released
    }
  }, []);

  const transformStyle = `translate3d(${viewport.x}px, ${viewport.y}px, 0) scale(${viewport.scale})`;

  return {
    viewport,
    transformStyle,
    zoomBy,
    resetViewport,
    handleWheel,
    startPan,
    movePan,
    endPan,
  };
}
