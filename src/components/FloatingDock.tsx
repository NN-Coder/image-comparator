import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeftRight,
  Columns2,
  Contrast,
  Layers,
  Maximize,
  Minus,
  Plus,
  RotateCcw,
  Rows2,
  SlidersHorizontal,
  SlidersVertical,
  Sparkles,
} from 'lucide-react';
import type { FitMode, LayoutMode, OverlayMode } from '../types/comparator';

interface FloatingDockProps {
  layout: LayoutMode;
  overlayMode: OverlayMode;
  fitMode: FitMode;
  opacityValue: number;
  zoomScale: number;
  canSwap: boolean;
  onSelectLayout: (layout: LayoutMode) => void;
  onSelectOverlayMode: (mode: OverlayMode) => void;
  onSelectFitMode: (mode: FitMode) => void;
  onOpacityChange: (value: number) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onSwap: () => void;
  onReset: () => void;
  onToggleFullscreen: () => void;
}

const LAYOUT_OPTIONS: Array<{ id: LayoutMode; label: string; icon: typeof Columns2; keyHint: string }> = [
  { id: 'side-by-side', label: 'Split', icon: Columns2, keyHint: '1' },
  { id: 'top-bottom', label: 'Stack', icon: Rows2, keyHint: '2' },
  { id: 'overlay', label: 'Overlay', icon: Layers, keyHint: '3' },
];

const OVERLAY_OPTIONS: Array<{ id: OverlayMode; label: string; icon: typeof SlidersHorizontal }> = [
  { id: 'curtain-horizontal', label: 'Wipe H', icon: SlidersHorizontal },
  { id: 'curtain-vertical', label: 'Wipe V', icon: SlidersVertical },
  { id: 'opacity', label: 'Fade', icon: Sparkles },
  { id: 'difference', label: 'Diff', icon: Contrast },
];

const FIT_OPTIONS: Array<{ id: FitMode; label: string }> = [
  { id: 'contain', label: 'Fit' },
  { id: 'cover', label: 'Fill' },
  { id: 'actual', label: '1:1' },
];

export function FloatingDock({
  layout,
  overlayMode,
  fitMode,
  opacityValue,
  zoomScale,
  canSwap,
  onSelectLayout,
  onSelectOverlayMode,
  onSelectFitMode,
  onOpacityChange,
  onZoomIn,
  onZoomOut,
  onSwap,
  onReset,
  onToggleFullscreen,
}: FloatingDockProps) {
  return (
    <div className="hud-bottom">
      {/* Contextual sub-pill floating cleanly above the dock in Overlay mode */}
      <AnimatePresence>
        {layout === 'overlay' && (
          <motion.div
            key="overlay-subpill"
            className="dock-subpill lg-dock"
            initial={{ opacity: 0, y: 10, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 460, damping: 34 }}
            role="group"
            aria-label="Overlay comparison mode"
          >
            {OVERLAY_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = overlayMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  className={`lg-btn ${active ? 'is-active' : ''}`}
                  onClick={() => onSelectOverlayMode(opt.id)}
                  title={opt.label}
                >
                  <Icon size={13} />
                  <span className="btn-label">{opt.label}</span>
                </button>
              );
            })}

            {overlayMode === 'opacity' && (
              <>
                <span className="lg-sep" />
                <span className="slot-letter b" style={{ width: 16, height: 16, fontSize: 9 }}>
                  B
                </span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={opacityValue}
                  onChange={(e) => {
                    const raw = parseFloat(e.target.value);
                    const snapped = Math.abs(raw - 0.5) <= 0.03 ? 0.5 : raw;
                    onOpacityChange(snapped);
                  }}
                  onDoubleClick={() => onOpacityChange(0.5)}
                  className="dock-opacity-slider"
                  title="Drag to fade (snaps to 50%, double-click to center)"
                  aria-label="Fade opacity between Image B and Image A"
                />
                <span className="slot-letter a" style={{ width: 16, height: 16, fontSize: 9 }}>
                  A
                </span>
                <span className="dock-opacity-pct">{Math.round(opacityValue * 100)}%</span>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Primary unified liquid glass dock */}
      <nav className="dock-main lg-dock" aria-label="Comparison controls">
        <div className="dock-group" role="tablist" aria-label="Layout">
          {LAYOUT_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = layout === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={active}
                className="lg-btn"
                style={{ color: active ? 'var(--text-primary)' : undefined }}
                onClick={() => onSelectLayout(opt.id)}
                title={`${opt.label} (${opt.keyHint})`}
              >
                {active && (
                  <motion.span
                    layoutId="dock-active-pill"
                    className="dock-active-bg"
                    transition={{ type: 'spring', stiffness: 480, damping: 36 }}
                  />
                )}
                <Icon size={14} style={{ position: 'relative', zIndex: 1 }} />
                <span className="btn-label" style={{ position: 'relative', zIndex: 1 }}>
                  {opt.label}
                </span>
              </button>
            );
          })}
        </div>

        <span className="lg-sep" />

        <div className="dock-group" role="group" aria-label="Sizing mode">
          {FIT_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={fitMode === opt.id}
              className={`lg-btn ${fitMode === opt.id ? 'is-active' : ''}`}
              onClick={() => onSelectFitMode(opt.id)}
              title={`Sizing mode: ${opt.label}`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <span className="lg-sep" />

        <div className="dock-group" role="group" aria-label="Zoom">
          <button
            type="button"
            className="lg-btn lg-btn-icon"
            onClick={onZoomOut}
            title="Zoom out"
            aria-label="Zoom out"
          >
            <Minus size={14} />
          </button>
          <span className="zoom-text">{Math.round(zoomScale * 100)}%</span>
          <button
            type="button"
            className="lg-btn lg-btn-icon"
            onClick={onZoomIn}
            title="Zoom in"
            aria-label="Zoom in"
          >
            <Plus size={14} />
          </button>
        </div>

        <span className="lg-sep" />

        <div className="dock-group">
          <button
            type="button"
            className="lg-btn lg-btn-icon"
            onClick={onSwap}
            disabled={!canSwap}
            title="Swap Image A and B (S)"
            aria-label="Swap images"
          >
            <ArrowLeftRight size={14} />
          </button>
          <button
            type="button"
            className="lg-btn lg-btn-icon"
            onClick={onReset}
            title="Reset zoom, pan & slider (R)"
            aria-label="Reset view"
          >
            <RotateCcw size={14} />
          </button>
          <button
            type="button"
            className="lg-btn lg-btn-icon"
            onClick={onToggleFullscreen}
            title="Fullscreen preview (F)"
            aria-label="Enter fullscreen"
          >
            <Maximize size={14} />
          </button>
        </div>
      </nav>
    </div>
  );
}
