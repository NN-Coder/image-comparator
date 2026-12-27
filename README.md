<div align="center">

<img src="./assets/logo.svg" alt="Imgom logo" width="84" />

# Imgom™

**Compare two images effortlessly with fluid liquid glass, right in your browser.**

[![Zero Backend](https://img.shields.io/badge/backend-none-3b82f6?style=flat-square)](#architecture)
[![Formats](https://img.shields.io/badge/formats-PNG%20%7C%20JPG%20%7C%20WEBP%20%7C%20AVIF%20%7C%20HEIC-22c55e?style=flat-square)](#supported-formats)
[![Comparison Modes](https://img.shields.io/badge/modes-Split%20%7C%20Stack%20%7C%20Wipe%20%7C%20Fade%20%7C%20Diff-a78bfa?style=flat-square)](#features)
[![Deployed on Vercel](https://img.shields.io/badge/host-Vercel-000000?style=flat-square)](#getting-started)

</div>

---

## Overview

**Imgom™** is a fast, modern, **100% client-side** image comparator built with a full-bleed liquid glass canvas. Load two images via upload, drag-and-drop, or clipboard paste and inspect them side by side, stacked top and bottom, or overlaid with an interactive curtain wipe, opacity fade, or difference blend — your images never leave your device.

## Features

### Flexible Input & Smart Paste
- **Upload, Drop, or Paste:** Click either slot, drag files onto a pane (or drop two files anywhere on the window), or press `Cmd+V` / `Ctrl+V` to paste screenshots and copied images directly.
- **Smart Empty-Slot Routing:** Pasting immediately after uploading Image `A` automatically populates Image `B` instead of overwriting `A`.
- **Persistent Labels:** Uploaded images keep their original **`A`** and **`B`** identity badges even when swapped or snapped between layouts.

### Comparison Modes & Layout Snapping
- **Split (Side-by-Side):** Horizontal split view with a draggable center divider and magnetic snap detents (`25%`, `50%`, `75%`; double-click to reset to `50/50`).
- **Stack (Top & Bottom):** Vertical split view with independent divider memory from Overlay mode.
- **Overlay:** Stack both images in a shared reference frame with four interactive inspection modes:
  - **Wipe H** — Horizontal left/right curtain slider.
  - **Wipe V** — Vertical top/bottom curtain slider (bottom image label automatically moves to the bottom-left corner).
  - **Fade** — Smooth opacity blend slider between Image `B` and Image `A`.
  - **Diff** — GPU-composited `mix-blend-mode: difference` view to highlight subtle pixel, color, or watermark differences.
- **Spatial Snap-to-Layout:** Drag any image label's grip handle toward the canvas edges (Left, Right, Top, Bottom) or Center to snap into Split, Stack, or Overlay mode.

### Mismatched Resolution Alignment
- **Automatic Scale Matching:** When Image `A` and Image `B` have different pixel dimensions, Imgom automatically matches the smaller image to the reference scale across **Fit**, **Fill**, **1:1**, and all **Overlay** modes — eliminating zoomed-in/zoomed-out mismatches.
- **Toggle Raw 1:1:** Click the top-right matched-scale pill (e.g., `B ×2.00 matched`) anytime to toggle between scale-matched alignment and raw unscaled pixel dimensions.

### Modern Liquid Glass Canvas
- **Full-Bleed Viewport:** Edge-to-edge canvas with floating, translucent liquid glass controls and hover-revealed slot actions.
- **Dark & Light Themes:** Switch effortlessly between dark and light liquid glass themes (`T`).
- **Canvas Backdrops:** Toggle between **Plain** (matches active theme color) and **Grid** (checkerboard for inspecting transparent PNGs).
- **Immersive Fullscreen:** Click the fullscreen icon (or press `F`) to hide all UI elements while keeping trackpad/mouse zoom and pan active. Press `F` or `Esc` to exit.
- **Synchronized Zoom & Pan:** Linked mouse wheel / trackpad pinch zoom and drag panning keep both images locked together.

## Supported Formats

| Format | Decoding | Notes |
| :--- | :--- | :--- |
| **PNG** | Native | Supports transparency (pair with **Grid** backdrop) |
| **JPG / JPEG** | Native | Instant zero-copy `ObjectURL` rendering |
| **WEBP** | Native | Instant zero-copy `ObjectURL` rendering |
| **AVIF** | Native | Supported on modern browsers |
| **HEIC / HEIF** | Native first, WASM fallback | Native in Safari; on Chrome/Firefox/Edge, displays a notice and lazy-loads `heic-to` in a Web Worker to decode locally |

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `1` | Switch to **Split** (Side-by-Side) |
| `2` | Switch to **Stack** (Top & Bottom) |
| `3` | Switch to **Overlay** |
| `F` | Toggle UI-free **Fullscreen** mode |
| `Esc` | Exit Fullscreen mode |
| `S` | Swap Image `A` and Image `B` positions |
| `R` | Reset zoom, pan, divider, and fade |
| `T` | Toggle **Dark / Light** theme |
| `←` / `→` or `↑` / `↓` | Nudge split or wipe position (`Shift` for larger steps) |
| `Cmd+V` / `Ctrl+V` | Paste image from clipboard |

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

Deploy to **Vercel** by importing the repository — `vercel.json` is preconfigured for Vite (`dist/` output).

## Architecture

```text
image-comparator/
├── index.html                  # Page shell, title (Imgom | Image Comparator), SVG favicon
├── vercel.json                 # Vercel static Vite deployment config
├── vite.config.ts              # Vite build & ES module worker config
├── assets/
│   └── logo.svg                # Imgom logo used in README
├── public/
│   └── assets/
│       └── logo.svg            # Served header logo & favicon
└── src/
    ├── App.tsx                 # App state, fullscreen, hotkeys, HUD & footer credit
    ├── main.tsx                # React 19 entrypoint
    ├── styles/
    │   ├── tokens.css          # Dark/light theme palette & liquid glass tokens
    │   ├── glass.css           # Translucent panel, dock & button primitives
    │   └── app.css             # Full-bleed stage, overlays, corners & responsive layout
    ├── types/
    │   └── comparator.ts       # Shared TypeScript interfaces
    ├── utils/
    │   ├── alignment.ts        # Shared reference-frame & mismatched-size scale math
    │   ├── format.ts           # Format validation, file sizes & dimension formatting
    │   ├── snapping.ts         # Magnetic detents & spatial snap-zone detection
    │   ├── imageLoader.ts      # Native decode probe & ObjectURL lifecycle
    │   ├── heicDecoder.ts      # Lazy-loaded Web Worker manager for heic-to
    │   └── heicWorker.ts       # Off-main-thread HEIC/HEIF → PNG conversion
    ├── hooks/
    │   ├── useImageSlots.ts    # Upload, smart paste routing, persistent A/B swap & cleanup
    │   ├── usePasteInput.ts    # Global clipboard paste listener
    │   ├── useViewportSync.ts  # Synchronized pan & zoom state
    │   └── useHotkeys.ts       # Keyboard shortcuts including F / Esc fullscreen
    └── components/
        ├── Stage.tsx           # Full-bleed stage & spatial snap ghosts
        ├── SideBySideView.tsx  # Split & Stack views with magnetic divider
        ├── SliderView.tsx      # GPU-clipped Wipe H/V, Fade & Difference overlay
        ├── ImagePane.tsx       # Dropzone, corner labels, hover actions & drag grip
        ├── FloatingDock.tsx    # Unified bottom liquid glass dock & Overlay sub-pill
        └── Toast.tsx           # Status, error & HEIC lazy-load warning notifications
```

## License

Copyright (c) 2026 Vespurn Studios. Built by [NN-Coder](https://github.com/NN-Coder/image-comparator). See [LICENSE](LICENSE) for details.
