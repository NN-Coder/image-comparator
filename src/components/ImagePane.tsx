import { useRef, useState } from 'react';
import { GripVertical, ImagePlus, Loader2, RefreshCw, X } from 'lucide-react';
import type { FitMode, ImageAsset, SlotId } from '../types/comparator';
import { FILE_ACCEPT_ATTR, formatDimensions } from '../utils/format';
import { getImageRenderStyle } from '../utils/alignment';

export type CornerPosition = 'top-left' | 'top-right' | 'bottom-left';

interface ImagePaneProps {
  slot: SlotId;
  asset: ImageAsset | null;
  otherAsset: ImageAsset | null;
  loading: boolean;
  fitMode: FitMode;
  matchScale: boolean;
  transformStyle: string;
  stageBounds?: { width: number; height: number } | null;
  cornerPosition?: CornerPosition;
  hideChrome?: boolean;
  isOverlayChild?: boolean;
  onSelectFiles: (files: File[], slot: SlotId) => void;
  onTryDemo?: () => void;
  onClear: (slot: SlotId) => void;
  onFocusSlot: (slot: SlotId) => void;
  onStartSnapDrag?: (slot: SlotId, event: React.PointerEvent) => void;
  onWheel?: (event: React.WheelEvent) => void;
  onPointerDownPan?: (event: React.PointerEvent<HTMLElement>) => void;
  onPointerMovePan?: (event: React.PointerEvent<HTMLElement>) => void;
  onPointerUpPan?: (event: React.PointerEvent<HTMLElement>) => void;
}

export function ImagePane({
  slot,
  asset,
  otherAsset,
  loading,
  fitMode,
  matchScale,
  transformStyle,
  stageBounds,
  cornerPosition = 'top-left',
  hideChrome = false,
  isOverlayChild = false,
  onSelectFiles,
  onTryDemo,
  onClear,
  onFocusSlot,
  onStartSnapDrag,
  onWheel,
  onPointerDownPan,
  onPointerMovePan,
  onPointerUpPan,
}: ImagePaneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const openPicker = () => {
    onFocusSlot(slot);
    inputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const list = event.target.files;
    if (list && list.length > 0) {
      onSelectFiles(Array.from(list), slot);
    }
    event.target.value = '';
  };

  const handleDragOver = (event: React.DragEvent) => {
    if (!event.dataTransfer.types.includes('Files')) return;
    event.preventDefault();
    event.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (event: React.DragEvent) => {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
    setIsDragOver(false);
  };

  const handleDrop = (event: React.DragEvent) => {
    if (!event.dataTransfer.files?.length) return;
    event.preventDefault();
    event.stopPropagation();
    setIsDragOver(false);
    onSelectFiles(Array.from(event.dataTransfer.files), slot);
  };

  const displaySlot = asset?.originSlot ?? slot;
  const label = displaySlot === 'a' ? 'A' : 'B';
  const slotLabel = slot === 'a' ? 'A' : 'B';
  const imgStyle = asset
    ? getImageRenderStyle(asset, otherAsset, fitMode, matchScale, stageBounds)
    : undefined;

  return (
    <div
      className={`image-pane ${isDragOver ? 'is-drop-target' : ''} ${asset && !isOverlayChild ? 'is-pannable' : ''}`}
      onMouseDown={() => onFocusSlot(slot)}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onWheel={asset && !isOverlayChild ? onWheel : undefined}
      onPointerDown={asset && !isOverlayChild ? onPointerDownPan : undefined}
      onPointerMove={asset && !isOverlayChild ? onPointerMovePan : undefined}
      onPointerUp={asset && !isOverlayChild ? onPointerUpPan : undefined}
      onPointerCancel={asset && !isOverlayChild ? onPointerUpPan : undefined}
    >
      <input
        ref={inputRef}
        type="file"
        accept={FILE_ACCEPT_ATTR}
        className="sr-only"
        aria-label={`Upload Image ${slotLabel}`}
        onChange={handleFileChange}
      />

      {loading ? (
        <div className="empty-card lg-panel">
          <div className="empty-badge-ring">
            <Loader2 size={22} className="spin" />
          </div>
          <p className="empty-title">Decoding Image {slotLabel}…</p>
          <p className="empty-sub">Processing locally in your browser.</p>
        </div>
      ) : asset ? (
        <>
          <div className="viewport-layer" style={{ transform: transformStyle }}>
            <img
              src={asset.url}
              alt={`Image ${label}: ${asset.name}`}
              className="rendered-image"
              style={imgStyle}
            />
          </div>

          {!hideChrome && !isOverlayChild && (
            <div
              className={`slot-corner ${cornerPosition}`}
              onPointerDown={(e) => e.stopPropagation()}
            >
              <div className="slot-tag lg-panel">
                <span className={`slot-letter ${displaySlot}`}>{label}</span>
                <div className="slot-text">
                  <span className="slot-name" title={asset.name}>
                    {asset.name}
                  </span>
                  <span className="slot-dims">
                    {formatDimensions(asset.width, asset.height)}
                  </span>
                </div>
                {asset.convertedFromHeic && (
                  <span className="heic-tag" title="Converted locally from HEIC/HEIF">
                    HEIC
                  </span>
                )}
                <div className="slot-hover-actions">
                  {onStartSnapDrag && (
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
                  )}
                  <button
                    type="button"
                    className="slot-mini"
                    onClick={openPicker}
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
          )}
        </>
      ) : (
        <div
          role="button"
          tabIndex={0}
          className={`empty-card lg-panel slot-${slot}`}
          onClick={openPicker}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openPicker();
            }
          }}
        >
          <div className="empty-badge-ring">
            <ImagePlus size={22} />
          </div>
          <p className="empty-title">Image {slotLabel}</p>
          <p className="empty-sub">Drop a file, click to browse, or paste from clipboard.</p>
          <span className="empty-formats">PNG · JPG · WEBP · AVIF · HEIC</span>
          {onTryDemo && (
            <button
              type="button"
              className="demo-link-btn"
              onClick={(e) => {
                e.stopPropagation();
                onTryDemo();
              }}
            >
              Or try a demo image pair
            </button>
          )}
        </div>
      )}
    </div>
  );
}
