import { useCallback, useEffect, useRef, useState } from 'react';
import type { ImageAsset, SlotId, ToastKind } from '../types/comparator';
import { loadImageAsset } from '../utils/imageLoader';

interface AddToastFn {
  (kind: ToastKind, title: string, message?: string): void;
}

export function useImageSlots(addToast: AddToastFn) {
  const [slots, setSlots] = useState<{ a: ImageAsset | null; b: ImageAsset | null }>({
    a: null,
    b: null,
  });
  const [loadingSlots, setLoadingSlots] = useState<{ a: boolean; b: boolean }>({
    a: false,
    b: false,
  });

  const urlsRef = useRef<{ a: string | null; b: string | null }>({ a: null, b: null });

  // Clean up all ObjectURLs on unmount
  useEffect(() => {
    return () => {
      if (urlsRef.current.a) URL.revokeObjectURL(urlsRef.current.a);
      if (urlsRef.current.b) URL.revokeObjectURL(urlsRef.current.b);
    };
  }, []);

  const loadIntoSlot = useCallback(
    async (slot: SlotId, file: File) => {
      setLoadingSlots((prev) => ({ ...prev, [slot]: true }));
      try {
        const asset = await loadImageAsset(file, slot, {
          onHeicWarning: () => {
            addToast(
              'warning',
              'Loading HEIC/HEIF Decoder (~1–2 MB)',
              'Your browser does not decode HEIC natively, so a local WASM converter is being downloaded once and run privately in your browser.'
            );
          },
          onHeicConverting: (fileName) => {
            addToast('info', 'Converting HEIC/HEIF locally', `Decoding ${fileName} to PNG preview…`);
          },
        });

        setSlots((prev) => {
          const oldUrl = prev[slot]?.url;
          if (oldUrl) URL.revokeObjectURL(oldUrl);
          urlsRef.current[slot] = asset.url;
          return { ...prev, [slot]: asset };
        });

        if (asset.convertedFromHeic) {
          addToast('success', `Loaded into Image ${slot.toUpperCase()}`, `Decoded ${asset.name} from HEIC/HEIF.`);
        }
      } catch (err) {
        addToast(
          'error',
          `Could not load Image ${slot.toUpperCase()}`,
          err instanceof Error ? err.message : 'Unknown error while reading image.'
        );
      } finally {
        setLoadingSlots((prev) => ({ ...prev, [slot]: false }));
      }
    },
    [addToast]
  );

  const loadFiles = useCallback(
    async (files: File[], preferredSlot?: SlotId) => {
      if (!files.length) return;
      if (files.length >= 2) {
        await Promise.all([loadIntoSlot('a', files[0]), loadIntoSlot('b', files[1])]);
        return;
      }

      const file = files[0];
      // Explicit slot upload/drop always replaces that slot
      if (preferredSlot) {
        await loadIntoSlot(preferredSlot, file);
        return;
      }

      const target: SlotId = !urlsRef.current.a ? 'a' : !urlsRef.current.b ? 'b' : 'b';
      await loadIntoSlot(target, file);
    },
    [loadIntoSlot]
  );

  // Paste always fills an empty slot first so pasting right after uploading A populates B
  const loadPastedFiles = useCallback(
    async (files: File[], preferredSlot?: SlotId) => {
      if (!files.length) return;
      if (files.length >= 2) {
        await Promise.all([loadIntoSlot('a', files[0]), loadIntoSlot('b', files[1])]);
        return;
      }

      const file = files[0];
      const hasA = Boolean(urlsRef.current.a);
      const hasB = Boolean(urlsRef.current.b);

      let target: SlotId;
      if (!hasA) {
        target = 'a';
      } else if (!hasB) {
        target = 'b';
      } else {
        target = preferredSlot ?? 'b';
      }

      await loadIntoSlot(target, file);
    },
    [loadIntoSlot]
  );

  const swapSlots = useCallback(() => {
    setSlots((prev) => {
      // Preserve originSlot so Image A keeps its A label and Image B keeps its B label
      const nextA = prev.b ? { ...prev.b, slot: 'a' as const } : null;
      const nextB = prev.a ? { ...prev.a, slot: 'b' as const } : null;
      urlsRef.current.a = nextA?.url ?? null;
      urlsRef.current.b = nextB?.url ?? null;
      return { a: nextA, b: nextB };
    });
  }, []);

  const clearSlot = useCallback((slot: SlotId) => {
    setSlots((prev) => {
      const oldUrl = prev[slot]?.url;
      if (oldUrl) URL.revokeObjectURL(oldUrl);
      urlsRef.current[slot] = null;
      return { ...prev, [slot]: null };
    });
  }, []);

  const loadDemoImages = useCallback(async () => {
    try {
      const [resA, resB] = await Promise.all([
        fetch('/assets/demo-original.jpg'),
        fetch('/assets/demo-graded.jpg'),
      ]);
      if (!resA.ok || !resB.ok) {
        throw new Error('Could not load demo images.');
      }
      const [blobA, blobB] = await Promise.all([resA.blob(), resB.blob()]);
      const fileA = new File([blobA], 'demo-original.jpg', { type: 'image/jpeg' });
      const fileB = new File([blobB], 'demo-graded.jpg', { type: 'image/jpeg' });
      await Promise.all([loadIntoSlot('a', fileA), loadIntoSlot('b', fileB)]);
    } catch (err) {
      addToast(
        'error',
        'Demo load failed',
        err instanceof Error ? err.message : 'Unable to fetch demo images.'
      );
    }
  }, [addToast, loadIntoSlot]);

  return {
    slots,
    loadingSlots,
    loadIntoSlot,
    loadFiles,
    loadPastedFiles,
    loadDemoImages,
    swapSlots,
    clearSlot,
  };
}
