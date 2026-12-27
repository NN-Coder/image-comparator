import { useEffect, useRef, useState } from 'react';
import { MoveHorizontal, MoveVertical } from 'lucide-react';
import type { FitMode, ImageAsset, OverlayMode, SlotId } from '../types/comparator';
import { applyMagneticDetent } from '../utils/snapping';
import { ImagePane } from './ImagePane';

interface SliderViewProps {
  overlayMode: OverlayMode;
  slots: { a: ImageAsset | null; b: ImageAsset | null };
  loadingSlots: { a: boolean; b: boolean };
  fitMode: FitMode;
  matchScale: boolean;
  splitPercent: number;
  opacityValue: number;
  transformStyle: string;
  onSplitChange: (next: number) => void;
  onSelectFiles: (files: File[], slot: SlotId) => void;
  onClear: (slot: SlotId) => void;
  onFocusSlot: (slot: SlotId) => void;
  onStartSnapDrag: (slot: SlotId, event: React.PointerEvent) => void;
  onWheel: (event: React.WheelEvent) => void;
  onPointerDownPan: (event: React.PointerEvent<HTMLElement>) => void;
  onPointerMovePan: (event: React.PointerEvent<HTMLElement>) => void;
  onPointerUpPan: (event: React.PointerEvent<HTMLElement>) => void;
}

export function SliderView({
  overlayMode,
  slots,
  loadingSlots,
  fitMode,
  matchScale,
  splitPercent,
  opacityValue,
  transformStyle,
  onSplitChange,
  onSelectFiles,
  onClear,
  onFocusSlot,
  onStartSnapDrag,
  onWheel,
  onPointerDownPan,
  onPointerMovePan,
  onPointerUpPan,
}: SliderViewProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const [liveDetent, setLiveDetent] = useState<number | null>(null);
  const [stageBounds, setStageBounds] = useState<{ width: number; height: number } | null>(null);

  const isCurtain = overlayMode === 'curtain-horizontal' || overlayMode === 'curtain-vertical';
  const isHoriz = overlayMode === 'curtain-horizontal';

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      setStageBounds({ width: rect.width, height: rect.height });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [slots.a, slots.b]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    el.style.setProperty('--split-pos', `${splitPercent}%`);
  }, [splitPercent]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    el.style.setProperty('--overlay-opacity', String(opacityValue));
  }, [opacityValue]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const updateSplitFromPointer = (clientX: number, clientY: number, disableSnap: boolean) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const raw = isHoriz
      ? ((clientX - rect.left) / Math.max(rect.width, 1)) * 100
      : ((clientY - rect.top) / Math.max(rect.height, 1)) * 100;
    const snapped = applyMagneticDetent(raw, disableSnap);

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      el.style.setProperty('--split-pos', `${snapped}%`);
      setLiveDetent(snapped);
    });

    onSplitChange(snapped);
  };

  const handleTrackDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
    updateSplitFromPointer(event.clientX, event.clientY, event.shiftKey);
  };

  const handleTrackMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    updateSplitFromPointer(event.clientX, event.clientY, event.shiftKey);
  };

  const handleTrackUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setDragging(false);
    setLiveDetent(null);
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // ignore
    }
  };

  // Fallback when fewer than two images are loaded
  if (!slots.a || !slots.b) {
    return (
      <div className="empty-stage-grid">
        <ImagePane
          slot="a"
          asset={slots.a}
          otherAsset={slots.b}
          loading={loadingSlots.a}
          fitMode={fitMode}
          matchScale={matchScale}
          transformStyle={transformStyle}
          cornerAlign="left"
          onSelectFiles={onSelectFiles}
          onClear={onClear}
          onFocusSlot={onFocusSlot}
          onStartSnapDrag={onStartSnapDrag}
        />
        <ImagePane
          slot="b"
          asset={slots.b}
          otherAsset={slots.a}
          loading={loadingSlots.b}
          fitMode={fitMode}
          matchScale={matchScale}
          transformStyle={transformStyle}
          cornerAlign="right"
          onSelectFiles={onSelectFiles}
          onClear={onClear}
          onFocusSlot={onFocusSlot}
          onStartSnapDrag={onStartSnapDrag}
        />
      </div>
    );
  }

  return (
    <div
      ref={stageRef}
      className="overlay-stage"
      onWheel={onWheel}
      onPointerDown={onPointerDownPan}
      onPointerMove={onPointerMovePan}
      onPointerUp={onPointerUpPan}
      onPointerCancel={onPointerUpPan}
    >
      {/* Base layer: Image B */}
      <div className="overlay-layer">
        <ImagePane
          slot="b"
          asset={slots.b}
          otherAsset={slots.a}
          loading={loadingSlots.b}
          fitMode={fitMode}
          matchScale={matchScale}
          transformStyle={transformStyle}
          stageBounds={stageBounds}
          cornerAlign="right"
          isOverlayChild
          onSelectFiles={onSelectFiles}
          onClear={onClear}
          onFocusSlot={onFocusSlot}
          onStartSnapDrag={onStartSnapDrag}
        />
      </div>

      {/* Top layer: Image A */}
      <div className={`overlay-layer overlay-layer-top mode-${overlayMode}`}>
        <ImagePane
          slot="a"
          asset={slots.a}
          otherAsset={slots.b}
          loading={loadingSlots.a}
          fitMode={fitMode}
          matchScale={matchScale}
          transformStyle={transformStyle}
          stageBounds={stageBounds}
          cornerAlign="left"
          isOverlayChild
          onSelectFiles={onSelectFiles}
          onClear={onClear}
          onFocusSlot={onFocusSlot}
          onStartSnapDrag={onStartSnapDrag}
        />
      </div>

      {/* Curtain slider track */}
      {isCurtain && (
        <>
          <div
            className={`curtain-track ${isHoriz ? 'horizontal' : 'vertical'} ${dragging ? 'is-dragging' : ''}`}
            role="slider"
            aria-label="Comparison curtain slider"
            aria-orientation={isHoriz ? 'horizontal' : 'vertical'}
            aria-valuemin={2}
            aria-valuemax={98}
            aria-valuenow={Math.round(splitPercent)}
            tabIndex={0}
            onPointerDown={handleTrackDown}
            onPointerMove={handleTrackMove}
            onPointerUp={handleTrackUp}
            onPointerCancel={handleTrackUp}
            onDoubleClick={() => onSplitChange(50)}
          >
            <div className="curtain-hairline" />
            <div className="curtain-knob lg-dock">
              {isHoriz ? <MoveHorizontal size={16} /> : <MoveVertical size={16} />}
            </div>
          </div>

          {dragging && liveDetent !== null && (
            <div className="detent-chip lg-dock">
              {Math.round(liveDetent)}%
              {(liveDetent === 25 || liveDetent === 50 || liveDetent === 75) && ' · SNAP'}
            </div>
          )}
        </>
      )}
    </div>
  );
}
