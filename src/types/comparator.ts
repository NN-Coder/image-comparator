export type SlotId = 'a' | 'b';

export type LayoutMode = 'side-by-side' | 'top-bottom' | 'overlay';

export type OverlayMode = 'curtain-horizontal' | 'curtain-vertical' | 'opacity' | 'difference';

export type FitMode = 'contain' | 'cover' | 'actual';

export type ThemeMode = 'dark' | 'light';

export type BackdropMode = 'ambient' | 'dark' | 'light' | 'checker';

export type SnapZone = 'left' | 'right' | 'top' | 'bottom' | 'center' | null;

export interface ImageAsset {
  id: string;
  slot: SlotId;
  url: string;
  name: string;
  mimeType: string;
  extension: string;
  size: number;
  width: number;
  height: number;
  convertedFromHeic: boolean;
}

export interface ViewportState {
  scale: number;
  x: number;
  y: number;
}

export type ToastKind = 'info' | 'warning' | 'error' | 'success';

export interface ToastMessage {
  id: string;
  kind: ToastKind;
  title: string;
  message?: string;
}
