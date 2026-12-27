import { useEffect, useRef, useState } from 'react';
import type {
  BackdropMode,
  FitMode,
  ImageAsset,
  LayoutMode,
  OverlayMode,
  SlotId,
  SnapZone,
} from '../types/comparator';
import { detectSnapZone } from '../utils/snapping';
import { SideBySideView } from './SideBySideView';
import { SliderView } from './SliderView';
import { ImagePane } from './ImagePane';

interface StageProps {
  layout: LayoutMode;
  overlayMode: OverlayMode;
  fitMode: FitMode;
  matchScale: boolean;
  hideChrome: boolean;
  backdrop: BackdropMode;
  slots: { a: ImageAsset | null; b: ImageAsset | null };
  loadingSlots: { a: boolean; b: boolean };
  splitPercent: number;
  opacityValue: number;
  transformStyle: string;
  onSplitChange: (next: number) => void;
  onSelectFiles: (files: File[], slot: SlotId) => void;
  onTryDemo?: () => void;
  onClear: (slot: SlotId) => void;
  onFocusSlot: (slot: SlotId) => void;
  onApplySnapLayout: (draggedSlot: SlotId, zone: Exclude<SnapZone, null>) => void;
  onWheel: (event: React.WheelEvent) => void;
  onPointerDownPan: (event: React.PointerEvent<HTMLElement>) => void;
  onPointerMovePan: (event: React.PointerEvent<HTMLElement>) => void;
  onPointerUpPan: (event: React.PointerEvent<HTMLElement>) => void;
}

const ZONE_LABELS: Record<Exclude<SnapZone, null>, string> = {
  left: 'Snap Left',
  right: 'Snap Right',
  top: 'Snap Top',
  bottom: 'Snap Bottom',
  center: 'Snap to Overlay',
};

export function Stage({
  layout,
  overlayMode,
  fitMode,
  matchScale,
  hideChrome,
  backdrop,
  slots,
  loadingSlots,
  splitPercent,
  opacityValue,
  transformStyle,
  onSplitChange,
  onSelectFiles,
  onTryDemo,
  onClear,
  onFocusSlot,
  onApplySnapLayout,
  onWheel,
  onPointerDownPan,
  onPointerMovePan,
  onPointerUpPan,
}: StageProps) {
  const wrapperRef = useRef<HTMLElement>(null);
  const [snapDrag, setSnapDrag] = useState<{ slot: SlotId; zone: SnapZone } | null>(null);

  const handleStartSnapDrag = (slot: SlotId, event: React.PointerEvent) => {
    event.preventDefault();
    const rect = wrapperRef.current?.getBoundingClientRect();
    const initialZone = rect ? detectSnapZone(event.clientX, event.clientY, rect) : null;
    setSnapDrag({ slot, zone: initialZone });
  };

  useEffect(() => {
    if (!snapDrag) return;

    const handleMove = (event: PointerEvent) => {
      const rect = wrapperRef.current?.getBoundingClientRect();
      if (!rect) return;
      const zone = detectSnapZone(event.clientX, event.clientY, rect);
      setSnapDrag((prev) => (prev ? { ...prev, zone } : null));
    };

    const handleUp = () => {
      if (snapDrag.zone) {
        onApplySnapLayout(snapDrag.slot, snapDrag.zone);
      }
      setSnapDrag(null);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [snapDrag, onApplySnapLayout]);

  const backdropClass =
    backdrop === 'grid' ? 'stage-backdrop-checker' : 'stage-backdrop-plain';

  const bothEmpty = !slots.a && !slots.b && !loadingSlots.a && !loadingSlots.b;

  return (
    <main ref={wrapperRef} className={`stage-full ${backdropClass}`}>
      {bothEmpty ? (
        <div className="empty-stage-grid">
          <ImagePane
            slot="a"
            asset={null}
            otherAsset={null}
            loading={false}
            fitMode={fitMode}
            matchScale={matchScale}
            transformStyle={transformStyle}
            onSelectFiles={onSelectFiles}
            onTryDemo={onTryDemo}
            onClear={onClear}
            onFocusSlot={onFocusSlot}
          />
          <ImagePane
            slot="b"
            asset={null}
            otherAsset={null}
            loading={false}
            fitMode={fitMode}
            matchScale={matchScale}
            transformStyle={transformStyle}
            onSelectFiles={onSelectFiles}
            onTryDemo={onTryDemo}
            onClear={onClear}
            onFocusSlot={onFocusSlot}
          />
        </div>
      ) : layout === 'overlay' ? (
        <SliderView
          overlayMode={overlayMode}
          slots={slots}
          loadingSlots={loadingSlots}
          fitMode={fitMode}
          matchScale={matchScale}
          hideChrome={hideChrome}
          splitPercent={splitPercent}
          opacityValue={opacityValue}
          transformStyle={transformStyle}
          onSplitChange={onSplitChange}
          onSelectFiles={onSelectFiles}
          onTryDemo={onTryDemo}
          onClear={onClear}
          onFocusSlot={onFocusSlot}
          onStartSnapDrag={handleStartSnapDrag}
          onWheel={onWheel}
          onPointerDownPan={onPointerDownPan}
          onPointerMovePan={onPointerMovePan}
          onPointerUpPan={onPointerUpPan}
        />
      ) : (
        <SideBySideView
          orientation={layout === 'side-by-side' ? 'horizontal' : 'vertical'}
          slots={slots}
          loadingSlots={loadingSlots}
          fitMode={fitMode}
          matchScale={matchScale}
          hideChrome={hideChrome}
          splitPercent={splitPercent}
          transformStyle={transformStyle}
          onSplitChange={onSplitChange}
          onSelectFiles={onSelectFiles}
          onTryDemo={onTryDemo}
          onClear={onClear}
          onFocusSlot={onFocusSlot}
          onStartSnapDrag={handleStartSnapDrag}
          onWheel={onWheel}
          onPointerDownPan={onPointerDownPan}
          onPointerMovePan={onPointerMovePan}
          onPointerUpPan={onPointerUpPan}
        />
      )}

      {snapDrag?.zone && (
        <div className="snap-overlay">
          <div className={`snap-ghost zone-${snapDrag.zone}`}>
            <span className="lg-dock" style={{ padding: '8px 18px', borderRadius: 999 }}>
              {ZONE_LABELS[snapDrag.zone]}
            </span>
          </div>
        </div>
      )}
    </main>
  );
}
