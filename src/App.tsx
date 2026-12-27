import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Github, Grid3X3, ImagePlus, Link2, Moon, Sun, Unlink2 } from 'lucide-react';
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
  const [backdrop, setBackdrop] = useState<BackdropMode>('plain');
  const [layout, setLayout] = useState<LayoutMode>('side-by-side');
  const [overlayMode, setOverlayMode] = useState<OverlayMode>('curtain-horizontal');
  const [fitMode, setFitMode] = useState<FitMode>('contain');
  const [matchScale, setMatchScale] = useState<boolean>(true);
  const [dividerPercent, setDividerPercent] = useState<number>(50);
  const [curtainPercent, setCurtainPercent] = useState<number>(50);
  const [opacityValue, setOpacityValue] = useState<number>(0.5);
  const [activeSlot, setActiveSlot] = useState<SlotId | null>(null);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showFsHint, setShowFsHint] = useState<boolean>(false);
  const [globalFileDrag, setGlobalFileDrag] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const dragCounterRef = useRef(0);
  const fsHintTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    return () => {
      if (fsHintTimerRef.current !== null) window.clearTimeout(fsHintTimerRef.current);
    };
  }, []);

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

  const { slots, loadingSlots, loadFiles, loadPastedFiles, loadDemoImages, swapSlots, clearSlot } =
    useImageSlots(addToast);
  const { viewport, transformStyle, zoomBy, resetViewport, handleWheel, startPan, movePan, endPan } =
    useViewportSync();

  const alignment = useMemo(
    () => getAlignmentInfo(slots.a, slots.b, matchScale),
    [slots.a, slots.b, matchScale]
  );

  usePasteInput({
    activeSlot,
    onPasteFiles: loadPastedFiles,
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

  const handleToggleFullscreen = useCallback(() => {
    setIsFullscreen((prev) => {
      const next = !prev;
      if (fsHintTimerRef.current !== null) {
        window.clearTimeout(fsHintTimerRef.current);
        fsHintTimerRef.current = null;
      }
      if (next) {
        setShowFsHint(true);
        fsHintTimerRef.current = window.setTimeout(() => {
          setShowFsHint(false);
          fsHintTimerRef.current = null;
        }, 3000);
      } else {
        setShowFsHint(false);
      }
      return next;
    });
  }, []);

  const handleExitFullscreen = useCallback(() => {
    setIsFullscreen(false);
    setShowFsHint(false);
    if (fsHintTimerRef.current !== null) {
      window.clearTimeout(fsHintTimerRef.current);
      fsHintTimerRef.current = null;
    }
  }, []);

  useHotkeys({
    isFullscreen,
    onSelectLayout: setLayout,
    onSwap: swapSlots,
    onReset: handleReset,
    onNudgeSplit: handleNudgeSplit,
    onToggleTheme: handleToggleTheme,
    onToggleFullscreen: handleToggleFullscreen,
    onExitFullscreen: handleExitFullscreen,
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
      loadPastedFiles(Array.from(event.dataTransfer.files));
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
  }, [loadPastedFiles]);

  const toggleBackdrop = () => {
    setBackdrop((prev) => (prev === 'plain' ? 'grid' : 'plain'));
  };

  return (
    <div className="canvas-root">
      {/* Full-bleed edge-to-edge stage */}
      <Stage
        layout={layout}
        overlayMode={overlayMode}
        fitMode={fitMode}
        matchScale={matchScale}
        hideChrome={isFullscreen}
        backdrop={backdrop}
        slots={slots}
        loadingSlots={loadingSlots}
        splitPercent={layout === 'overlay' ? curtainPercent : dividerPercent}
        opacityValue={opacityValue}
        transformStyle={transformStyle}
        onSplitChange={layout === 'overlay' ? setCurtainPercent : setDividerPercent}
        onSelectFiles={loadFiles}
        onTryDemo={loadDemoImages}
        onClear={clearSlot}
        onFocusSlot={setActiveSlot}
        onApplySnapLayout={handleApplySnapLayout}
        onWheel={handleWheel}
        onPointerDownPan={startPan}
        onPointerMovePan={movePan}
        onPointerUpPan={endPan}
      />

      {/* Minimal floating top HUD */}
      {!isFullscreen && (
        <header className="hud-top">
          <div className="brand-capsule lg-panel">
            <img src="/assets/logo.svg" alt="Imgom logo" className="brand-logo-img" />
            <span className="brand-name">
              Imgom<sup className="brand-tm">™</sup>
            </span>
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
                onClick={toggleBackdrop}
                title="Toggle canvas backdrop between Plain (theme color) and Grid (checkerboard)"
              >
                <Grid3X3 size={13} />
                <span className="btn-label">{backdrop === 'grid' ? 'Grid' : 'Plain'}</span>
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
      )}

      {/* Bottom unified floating dock */}
      {!isFullscreen && (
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
          onToggleFullscreen={handleToggleFullscreen}
        />
      )}

      {/* Bottom-right translucent copyright text */}
      {!isFullscreen && (
        <footer className="footer-credit">
          <div className="footer-credit-line">
            <span>Built by </span>
            <a
              href="https://github.com/NN-Coder/image-comparator"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="NN-Coder on GitHub"
            >
              NN-Coder
              <Github size={12} />
            </a>
          </div>
          <span className="footer-credit-line">© 2026 Vespurn Studios</span>
        </footer>
      )}

      {/* Temporary fullscreen exit notification */}
      <AnimatePresence>
        {showFsHint && (
          <div className="fullscreen-hint-wrap">
            <motion.div
              key="fs-hint"
              className="fullscreen-hint lg-dock"
              initial={{ opacity: 0, y: -18, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -14, scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 460, damping: 32 }}
              role="status"
              aria-live="polite"
            >
              Press <kbd>F</kbd> or <kbd>Esc</kbd> to exit fullscreen
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {!isFullscreen && <ToastStack toasts={toasts} onDismiss={dismissToast} />}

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
