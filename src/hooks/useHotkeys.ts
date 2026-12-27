import { useEffect } from 'react';
import type { LayoutMode } from '../types/comparator';

interface UseHotkeysOptions {
  isFullscreen: boolean;
  onSelectLayout: (layout: LayoutMode) => void;
  onSwap: () => void;
  onReset: () => void;
  onNudgeSplit: (delta: number) => void;
  onToggleTheme: () => void;
  onToggleFullscreen: () => void;
  onExitFullscreen: () => void;
}

export function useHotkeys({
  isFullscreen,
  onSelectLayout,
  onSwap,
  onReset,
  onNudgeSplit,
  onToggleTheme,
  onToggleFullscreen,
  onExitFullscreen,
}: UseHotkeysOptions) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const step = event.shiftKey ? 8 : 2;
      switch (event.key.toLowerCase()) {
        case 'escape':
          if (isFullscreen) {
            event.preventDefault();
            onExitFullscreen();
          }
          break;
        case 'f':
          event.preventDefault();
          onToggleFullscreen();
          break;
        case '1':
          onSelectLayout('side-by-side');
          break;
        case '2':
          onSelectLayout('top-bottom');
          break;
        case '3':
          onSelectLayout('overlay');
          break;
        case 's':
          onSwap();
          break;
        case 'r':
          onReset();
          break;
        case 't':
          onToggleTheme();
          break;
        case 'arrowleft':
        case 'arrowup':
          event.preventDefault();
          onNudgeSplit(-step);
          break;
        case 'arrowright':
        case 'arrowdown':
          event.preventDefault();
          onNudgeSplit(step);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen, onSelectLayout, onSwap, onReset, onNudgeSplit, onToggleTheme, onToggleFullscreen, onExitFullscreen]);
}
