import { useEffect } from 'react';
import type { SlotId } from '../types/comparator';

interface UsePasteInputOptions {
  activeSlot: SlotId | null;
  onPasteFiles: (files: File[], preferredSlot?: SlotId) => void;
}

export function usePasteInput({ activeSlot, onPasteFiles }: UsePasteInputOptions) {
  useEffect(() => {
    const handlePaste = (event: ClipboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }

      const items = event.clipboardData?.items;
      if (!items || items.length === 0) return;

      const files: File[] = [];
      for (const item of Array.from(items)) {
        if (item.kind === 'file') {
          const file = item.getAsFile();
          if (file) {
            files.push(file);
          }
        }
      }

      if (files.length > 0) {
        event.preventDefault();
        onPasteFiles(files, activeSlot ?? undefined);
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [activeSlot, onPasteFiles]);
}
