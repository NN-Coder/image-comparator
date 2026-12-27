import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Grid3X3, ImagePlus, Layers, Link2, Moon, Sun, Unlink2 } from 'lucide-react';
import type {
  BackdropMode,
  FitMode,
  LayoutMode,
  OverlayMode,
  SlotId,
  SnapZone,
  ThemeMode,
  ToastKind,
  ToastMessage,
} from './types/comparator';
import { useImageSlots } from './hooks/useImageSlots';
import { usePasteInput } from './hooks/usePasteInput';
import { useViewportSync } from './hooks/useViewportSync';
import { useHotkeys } from './hooks/useHotkeys';
import { getAlignmentInfo } from './utils/alignment';
import { Stage } from './components/Stage';
import { FloatingDock } from './components/FloatingDock';
import { ToastStack } from './components/Toast';

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [backdrop, setBackdrop] = useState<BackdropMode>('ambient');
  const [layout, setLayout] = useState<LayoutMode>('side-by-side');
  const [overlayMode, setOverlayMode] = useState<OverlayMode>('curtain-horizontal');
  const [fitMode, setFitMode] = useState<FitMode>('contain');
  const [matchScale, setMatchScale] = useState<boolean>(true);
  const [dividerPercent, setDividerPercent] = useState<number>(50);
  const [curtainPercent, setCurtainPercent] = useState<number>(50);
  const [opacityValue, setOpacityValue] = useState<number>(0.5);
  const [activeSlot, setActiveSlot] = useState<SlotId | null>(null);
  const [globalFileDrag, setGlobalFileDrag] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const dragCounterRef = useRef(0);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((kind: ToastKind, title: string, message?: string) => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev.slice(-3), { id, kind, title, message }]);
    const ttl = kind === 'error' ? 7000 : kind === 'warning' ? 6500 : 4000;
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, ttl);
  }, []);

  const { slots, loadingSlots, loadFiles, swapSlots, clearSlot } = useImageSlots(addToast);
  const { viewport, transformStyle, zoomBy, resetViewport, handleWheel, startPan, movePan, endPan } =
    useViewportSync();

  const alignment = useMemo(
    () => getAlignmentInfo(slots.a, slots.b, matchScale),
    [slots.a, slots.b, matchScale]
  );

  usePasteInput({
    activeSlot,
    onPasteFiles: loadFiles,
  });

  const handleReset = useCallback(() => {
    resetViewport();
    setDividerPercent(50);
    setCurtainPercent(50);
    setOpacityValue(0.5);
  }, [resetViewport]);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const handleNudgeSplit = useCallback(
    (delta: number) => {
      if (layout === 'overlay') {
        setCurtainPercent((prev) => Math.min(98, Math.max(2, prev + delta)));
      } else {
        setDividerPercent((prev) => Math.min(82, Math.max(18, prev + delta)));
      }
    },
    [layout]
  );

  useHotkeys({
    onSelectLayout: setLayout,
    onSwap: swapSlots,
    onReset: handleReset,
    onNudgeSplit: handleNudgeSplit,
    onToggleTheme: handleToggleTheme,
  });

  const handleApplySnapLayout = useCallback(
    (draggedSlot: SlotId, zone: Exclude<SnapZone, null>) => {
      if (zone === 'center') {
        setLayout('overlay');
        return;
      }
      if (zone === 'left' || zone === 'right') {
        setLayout('side-by-side');
        if ((zone === 'left' && draggedSlot === 'b') || (zone === 'right' && draggedSlot === 'a')) {
          swapSlots();
        }
        return;
      }
      if (zone === 'top' || zone === 'bottom') {
        setLayout('top-bottom');
        if ((zone === 'top' && draggedSlot === 'b') || (zone === 'bottom' && draggedSlot === 'a')) {
          swapSlots();
        }
      }
    },
    [swapSlots]
  );

  // Global drag-and-drop overlay
  useEffect(() => {
    const onDragEnter = (event: DragEvent) => {
      if (!event.dataTransfer?.types.includes('Files')) return;
      event.preventDefault();
      dragCounterRef.current += 1;
      setGlobalFileDrag(true);
    };

    const onDragOver = (event: DragEvent) => {
      if (!event.dataTransfer?.types.includes('Files')) return;
      event.preventDefault();
    };

    const onDragLeave = () => {
      dragCounterRef.current = Math.max(0, dragCounterRef.current - 1);
      if (dragCounterRef.current === 0) {
        setGlobalFileDrag(false);
      }
    };

    const onDrop = (event: DragEvent) => {
      dragCounterRef.current = 0;
      setGlobalFileDrag(false);
      if (!event.dataTransfer?.files?.length) return;
      event.preventDefault();
      loadFiles(Array.from(event.dataTransfer.files));
    };

    window.addEventListener('dragenter', onDragEnter);
    window.addEventListener('dragover', onDragOver);
    window.addEventListener('dragleave', onDragLeave);
    window.addEventListener('drop', onDrop);
    return () => {
      window.removeEventListener('dragenter', onDragEnter);
      window.removeEventListener('dragover', onDragOver);
      window.removeEventListener('dragleave', onDragLeave);
      window.removeEventListener('drop', onDrop);
    };
  }, [loadFiles]);

  const cycleBackdrop = () => {
    setBackdrop((prev) => {
      if (prev === 'ambient') return 'checker';
      if (prev === 'checker') return 'dark';
      if (prev === 'dark') return 'light';
      return 'ambient';
    });
  };

  const backdropLabel =
    backdrop === 'ambient'
      ? 'Ambient'
      : backdrop === 'checker'
        ? 'Grid'
        : backdrop === 'dark'
          ? 'Dark'
          : 'Light';

  return (
    <div className="canvas-root">
      {/* Ambient drifting backdrop */}
      <div className="ambient-canvas" aria-hidden="true">
        <div className="ambient-orb ambient-orb-1" />
        <div className="ambient-orb ambient-orb-2" />
        <div className="ambient-orb ambient-orb-3" />
      </div>

      {/* Full-bleed edge-to-edge stage */}
      <Stage
        layout={layout}
        overlayMode={overlayMode}
        fitMode={fitMode}
        matchScale={matchScale}
        backdrop={backdrop}
        slots={slots}
        loadingSlots={loadingSlots}
        splitPercent={layout === 'overlay' ? curtainPercent : dividerPercent}
        opacityValue={opacityValue}
        transformStyle={transformStyle}
        onSplitChange={layout === 'overlay' ? setCurtainPercent : setDividerPercent}
        onSelectFiles={loadFiles}
        onClear={clearSlot}
        onFocusSlot={setActiveSlot}
        onApplySnapLayout={handleApplySnapLayout}
        onWheel={handleWheel}
        onPointerDownPan={startPan}
        onPointerMovePan={movePan}
        onPointerUpPan={endPan}
      />

      {/* Minimal floating top HUD */}
      <header className="hud-top">
        <div className="brand-capsule lg-panel">
          <span className="brand-dot">
            <Layers size={13} />
          </span>
          <span className="brand-name">Comparator</span>
        </div>

        <div className="top-right-group">
          {alignment.hasDifferentSizes && alignment.matchLabel && (
            <button
              type="button"
              className="match-pill lg-panel"
              onClick={() => setMatchScale((prev) => !prev)}
              title="Toggle automatic scale matching when images have different pixel dimensions"
            >
              {matchScale ? (
                <Link2 size={13} style={{ color: 'var(--accent-a-ink)' }} />
              ) : (
                <Unlink2 size={13} />
              )}
              <strong>{alignment.matchLabel}</strong>
            </button>
          )}

          <div className="top-capsule lg-panel">
            <button
              type="button"
              className="lg-btn"
              onClick={cycleBackdrop}
              title={`Canvas backdrop: ${backdropLabel} (click to cycle)`}
            >
              <Grid3X3 size={13} />
              <span className="btn-label">{backdropLabel}</span>
            </button>
            <span className="lg-sep" />
            <button
              type="button"
              className="lg-btn lg-btn-icon"
              onClick={handleToggleTheme}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme (T)`}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
            </button>
          </div>
        </div>
      </header>

      {/* Bottom unified floating dock */}
      <FloatingDock
        layout={layout}
        overlayMode={overlayMode}
        fitMode={fitMode}
        opacityValue={opacityValue}
        zoomScale={viewport.scale}
        canSwap={Boolean(slots.a || slots.b)}
        onSelectLayout={setLayout}
        onSelectOverlayMode={setOverlayMode}
        onSelectFitMode={setFitMode}
        onOpacityChange={setOpacityValue}
        onZoomIn={() => zoomBy(1.25)}
        onZoomOut={() => zoomBy(0.8)}
        onSwap={swapSlots}
        onReset={handleReset}
      />

      <ToastStack toasts={toasts} onDismiss={dismissToast} />

      {globalFileDrag && (
        <div className="global-drop-overlay">
          <div className="global-drop-card lg-dock">
            <ImagePlus size={34} style={{ color: 'var(--accent-a)' }} />
            <div style={{ fontSize: 17, fontWeight: 600, letterSpacing: '-0.02em' }}>
              Drop to compare
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
              Drop 1 or 2 images anywhere on the canvas.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
