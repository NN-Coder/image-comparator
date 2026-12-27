import { useEffect, useRef, useState } from 'react';
import { GripVertical, MoveHorizontal, MoveVertical, RefreshCw, X } from 'lucide-react';
import type { FitMode, ImageAsset, OverlayMode, SlotId } from '../types/comparator';
import { formatDimensions } from '../utils/format';
import { applyMagneticDetent } from '../utils/snapping';
import { ImagePane } from './ImagePane';

interface SliderViewProps {
  overlayMode: OverlayMode;
  slots: { a: ImageAsset | null; b: ImageAsset | null };
  loadingSlots: { a: boolean; b: boolean };
  fitMode: FitMode;
  matchScale: boolean;
  hideChrome: boolean;
  splitPercent: number;
  opacityValue: number;
  transformStyle: string;
  onSplitChange: (next: number) => void;
  onSelectFiles: (files: File[], slot: SlotId) => void;
  onTryDemo?: () => void;
  onClear: (slot: SlotId) => void;
  onFocusSlot: (slot: SlotId) => void;
  onStartSnapDrag: (slot: SlotId, event: React.PointerEvent) => void;
  onWheel: (event: React.WheelEvent) => void;
  onPointerDownPan: (event: React.PointerEvent<HTMLElement>) => void;
  onPointerMovePan: (event: React.PointerEvent<HTMLElement>) => void;
  onPointerUpPan: (event: React.PointerEvent<HTMLElement>) => void;
}

interface OverlayCornerTagProps {
  slot: SlotId;
  asset: ImageAsset;
  positionClass: string;
  onClear: (slot: SlotId) => void;
  onStartSnapDrag: (slot: SlotId, event: React.PointerEvent) => void;
  onReplace: (slot: SlotId) => void;
}

function OverlayCornerTag({
  slot,
  asset,
  positionClass,
  onClear,
  onStartSnapDrag,
  onReplace,
}: OverlayCornerTagProps) {
  const displaySlot = asset.originSlot ?? slot;
  const label = displaySlot === 'a' ? 'A' : 'B';

  return (
    <div
      className={`slot-corner ${positionClass}`}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="slot-tag lg-panel">
        <span className={`slot-letter ${displaySlot}`}>{label}</span>
        <div className="slot-text">
          <span className="slot-name" title={asset.name}>
            {asset.name}
          </span>
          <span className="slot-dims">{formatDimensions(asset.width, asset.height)}</span>
        </div>
        {asset.convertedFromHeic && (
          <span className="heic-tag" title="Converted locally from HEIC/HEIF">
            HEIC
          </span>
        )}
        <div className="slot-hover-actions">
          <span
            className="slot-grip"
            title="Drag to edge to snap layout"
            onPointerDown={(e) => {
              e.stopPropagation();
              onStartSnapDrag(slot, e);
            }}
          >
            <GripVertical size={13} />
          </span>
          <button
            type="button"
            className="slot-mini"
            onClick={() => onReplace(slot)}
            title={`Replace Image ${label}`}
            aria-label={`Replace Image ${label}`}
          >
            <RefreshCw size={12} />
          </button>
          <button
            type="button"
            className="slot-mini"
            onClick={() => onClear(slot)}
            title={`Remove Image ${label}`}
            aria-label={`Remove Image ${label}`}
          >
            <X size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}

export function SliderView({
  overlayMode,
  slots,
  loadingSlots,
  fitMode,
  matchScale,
  hideChrome,
  splitPercent,
  opacityValue,
  transformStyle,
  onSplitChange,
  onSelectFiles,
  onTryDemo,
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
  const [stageBounds, setStageBounds] = useState<{ width: number; height: number } | null>(null);

  const isCurtain = overlayMode === 'curtain-horizontal' || overlayMode === 'curtain-vertical';
  const isHoriz = overlayMode === 'curtain-horizontal';
  const isVert = overlayMode === 'curtain-vertical';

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
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // ignore
    }
  };

  const handleReplace = (slot: SlotId) => {
    const input = document.querySelector<HTMLInputElement>(
      `input[aria-label="Upload Image ${slot === 'a' ? 'A' : 'B'}"]`
    );
    input?.click();
  };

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
          cornerPosition="top-left"
          hideChrome={hideChrome}
          onSelectFiles={onSelectFiles}
          onTryDemo={onTryDemo}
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
          cornerPosition="top-right"
          hideChrome={hideChrome}
          onSelectFiles={onSelectFiles}
          onTryDemo={onTryDemo}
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
          cornerPosition={isVert ? 'bottom-left' : 'top-right'}
          hideChrome={hideChrome}
          isOverlayChild
          onSelectFiles={onSelectFiles}
          onTryDemo={onTryDemo}
          onClear={onClear}
          onFocusSlot={onFocusSlot}
          onStartSnapDrag={onStartSnapDrag}
        />
      </div>

      {/* Top layer: Image A (clipped / faded / blended) */}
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
          cornerPosition="top-left"
          hideChrome={hideChrome}
          isOverlayChild
          onSelectFiles={onSelectFiles}
          onTryDemo={onTryDemo}
          onClear={onClear}
          onFocusSlot={onFocusSlot}
          onStartSnapDrag={onStartSnapDrag}
        />
      </div>

      {/* Crisp corner labels rendered OUTSIDE clip-path / opacity / blend-mode layers */}
      {!hideChrome && (
        <>
          <OverlayCornerTag
            slot="a"
            asset={slots.a}
            positionClass="top-left"
            onClear={onClear}
            onStartSnapDrag={onStartSnapDrag}
            onReplace={handleReplace}
          />
          <OverlayCornerTag
            slot="b"
            asset={slots.b}
            positionClass={isVert ? 'bottom-left' : 'top-right'}
            onClear={onClear}
            onStartSnapDrag={onStartSnapDrag}
            onReplace={handleReplace}
          />
        </>
      )}

      {/* Curtain slider track */}
      {isCurtain && (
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
          {!hideChrome && (
            <div className="curtain-knob lg-dock">
              {isHoriz ? <MoveHorizontal size={16} /> : <MoveVertical size={16} />}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
