import { useRef, useState } from 'react';
import { GripHorizontal, GripVertical } from 'lucide-react';
import type { FitMode, ImageAsset, SlotId } from '../types/comparator';
import { clampDividerPercent } from '../utils/snapping';
import { ImagePane } from './ImagePane';

interface SideBySideViewProps {
  orientation: 'horizontal' | 'vertical';
  slots: { a: ImageAsset | null; b: ImageAsset | null };
  loadingSlots: { a: boolean; b: boolean };
  fitMode: FitMode;
  matchScale: boolean;
  hideChrome: boolean;
  splitPercent: number;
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

export function SideBySideView({
  orientation,
  slots,
  loadingSlots,
  fitMode,
  matchScale,
  hideChrome,
  splitPercent,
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
}: SideBySideViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  const isHoriz = orientation === 'horizontal';

  const updateFromPointer = (clientX: number, clientY: number, disableSnap: boolean) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const raw = isHoriz
      ? ((clientX - rect.left) / Math.max(rect.width, 1)) * 100
      : ((clientY - rect.top) / Math.max(rect.height, 1)) * 100;
    onSplitChange(clampDividerPercent(raw, disableSnap));
  };

  const handleDividerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
    updateFromPointer(event.clientX, event.clientY, event.shiftKey);
  };

  const handleDividerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    updateFromPointer(event.clientX, event.clientY, event.shiftKey);
  };

  const handleDividerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setDragging(false);
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // ignore
    }
  };

  return (
    <div
      ref={containerRef}
      className={`stage-inner ${isHoriz ? 'layout-side-by-side' : 'layout-top-bottom'}`}
    >
      <div
        className="split-pane"
        style={isHoriz ? { width: `${splitPercent}%` } : { height: `${splitPercent}%` }}
      >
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
          onWheel={onWheel}
          onPointerDownPan={onPointerDownPan}
          onPointerMovePan={onPointerMovePan}
          onPointerUpPan={onPointerUpPan}
        />
      </div>

      <div
        className={`split-divider ${orientation} ${dragging ? 'is-dragging' : ''}`}
        role="separator"
        aria-orientation={isHoriz ? 'vertical' : 'horizontal'}
        aria-valuenow={Math.round(splitPercent)}
        aria-valuemin={18}
        aria-valuemax={82}
        tabIndex={0}
        onPointerDown={handleDividerDown}
        onPointerMove={handleDividerMove}
        onPointerUp={handleDividerUp}
        onPointerCancel={handleDividerUp}
        onDoubleClick={() => onSplitChange(50)}
        title="Drag to resize split (double-click to snap to 50/50)"
      >
        <div className="split-divider-line" />
        <div className="split-divider-handle lg-dock">
          {isHoriz ? <GripVertical size={12} /> : <GripHorizontal size={12} />}
        </div>
      </div>

      <div className="split-pane" style={{ flex: 1 }}>
        <ImagePane
          slot="b"
          asset={slots.b}
          otherAsset={slots.a}
          loading={loadingSlots.b}
          fitMode={fitMode}
          matchScale={matchScale}
          transformStyle={transformStyle}
          cornerPosition={isHoriz ? 'top-right' : 'top-left'}
          hideChrome={hideChrome}
          onSelectFiles={onSelectFiles}
          onTryDemo={onTryDemo}
          onClear={onClear}
          onFocusSlot={onFocusSlot}
          onStartSnapDrag={onStartSnapDrag}
          onWheel={onWheel}
          onPointerDownPan={onPointerDownPan}
          onPointerMovePan={onPointerMovePan}
          onPointerUpPan={onPointerUpPan}
        />
      </div>
    </div>
  );
}
