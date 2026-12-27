<div align="center">

<img src="./assets/logo.svg" alt="Imgom logo" width="76" />

# Imgom™

**Compare two images directly in your browser.**

[![Zero Backend](https://img.shields.io/badge/backend-none-3b82f6?style=flat-square)](#architecture)
[![Formats](https://img.shields.io/badge/formats-PNG%20%7C%20JPG%20%7C%20WEBP%20%7C%20AVIF%20%7C%20HEIC-22c55e?style=flat-square)](#supported-formats)
[![Modes](https://img.shields.io/badge/modes-Split%20%7C%20Stack%20%7C%20Wipe%20%7C%20Fade%20%7C%20Diff-a78bfa?style=flat-square)](#features)

</div>

---

## Overview

Imgom lets you inspect two images side by side, stacked top and bottom, or overlaid with a wipe slider, opacity fade, or difference blend. Everything runs in the browser. Your files never leave your device.

## Demo

Overlay **Wipe H** comparing the built-in default photo (`40%`, left) and color-graded version (`60%`, right) in **Fill** mode at `100%` zoom, **Plain** backdrop, and dark theme.

<div align="center">

<img src="./assets/demo-screenshot.png" alt="Imgom comparing a default and color-graded landscape photo in Overlay Wipe H mode at 40% / 60%" width="860" />

</div>

## Features

### Input
- Upload from a file picker, drag and drop onto either pane (or drop two files anywhere on the page), or paste with `Cmd+V` / `Ctrl+V`.
- Pasting right after you upload Image A fills Image B instead of replacing A.
- Images keep their original **A** and **B** labels when you swap or rearrange panes.

### Comparison Modes
- **Split:** Side-by-side panes with a draggable divider that snaps to `25%`, `50%`, and `75%`. Double-click the divider to center it.
- **Stack:** Top-and-bottom panes. Stack keeps its own divider position separate from Overlay.
- **Overlay:** Both images share one frame with four modes:
  - **Wipe H:** Horizontal curtain slider.
  - **Wipe V:** Vertical curtain slider. Image B's label moves to the bottom left.
  - **Fade:** Opacity slider between B and A.
  - **Diff:** Difference blend mode to spot small color or pixel changes.
- **Snap-to-Layout:** Drag any image label's grip handle toward the screen edges or center to switch between Split, Stack, and Overlay.

### Sizing & Alignment
- When two images have different pixel dimensions, Imgom scales the smaller one to match the larger image across **Fit**, **Fill**, **1:1**, and **Overlay**.
- Click the matched-scale pill in the top right (for example, `B ×2.00 matched`) to toggle back to raw unscaled 1:1 pixels.
- Zoom with a scroll wheel or trackpad pinch and drag to pan. Both images stay locked together.

### Interface
- Full-bleed canvas with minimal floating translucent controls.
- Dark and light themes (`T`).
- Two canvas backdrops: **Plain** (matches the active theme) and **Grid** (checkerboard for transparency).
- Fullscreen mode (`F`) hides all UI while keeping zoom and pan active. Press `F` or `Esc` to exit.

## Supported Formats

| Format | Decoding | Notes |
| :--- | :--- | :--- |
| **PNG** | Native | Pair with the **Grid** backdrop for transparency |
| **JPG / JPEG** | Native | Loaded via local `ObjectURL` |
| **WEBP** | Native | Loaded via local `ObjectURL` |
| **AVIF** | Native | Works on browsers with AVIF support |
| **HEIC / HEIF** | Native, then WASM fallback | Native in Safari. Other browsers show a notice and lazy-load `heic-to` in a Web Worker |

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `1` | Switch to **Split** |
| `2` | Switch to **Stack** |
| `3` | Switch to **Overlay** |
| `F` | Toggle **Fullscreen** |
| `Esc` | Exit fullscreen |
| `S` | Swap Image A and Image B |
| `R` | Reset zoom, pan, divider, and fade |
| `T` | Toggle dark / light theme |
| `←` / `→` or `↑` / `↓` | Nudge the split or wipe (`Shift` moves faster) |
| `Cmd+V` / `Ctrl+V` | Paste an image from the clipboard |

## Architecture

```text
image-comparator/
├── index.html                  # App shell, title, SVG favicon
├── vercel.json                 # Vercel static config
├── vite.config.ts              # Vite & worker config
├── assets/
│   └── logo.svg                # Logo used in README
├── public/
│   └── assets/
│       └── logo.svg            # Served header logo & favicon
└── src/
    ├── App.tsx                 # State, fullscreen, hotkeys, HUD & footer
    ├── main.tsx                # React 19 entrypoint
    ├── styles/
    │   ├── tokens.css          # Theme palette & surface tokens
    │   ├── glass.css           # Translucent panel, dock & button styles
    │   └── app.css             # Canvas, overlays, corners & mobile rules
    ├── types/
    │   └── comparator.ts       # Shared TypeScript types
    ├── utils/
    │   ├── alignment.ts        # Shared frame & mismatched-size scaling
    │   ├── format.ts           # File validation & formatting helpers
    │   ├── snapping.ts         # Detent & edge snap-zone math
    │   ├── imageLoader.ts      # Native probe & ObjectURL cleanup
    │   ├── heicDecoder.ts      # Lazy Web Worker wrapper for heic-to
    │   └── heicWorker.ts       # Off-main-thread HEIC/HEIF conversion
    ├── hooks/
    │   ├── useImageSlots.ts    # Upload, paste routing, A/B labels & swap
    │   ├── usePasteInput.ts    # Global paste listener
    │   ├── useViewportSync.ts  # Synced pan & zoom state
    │   └── useHotkeys.ts       # Keyboard shortcuts
    └── components/
        ├── Stage.tsx           # Full-bleed stage & snap ghosts
        ├── SideBySideView.tsx  # Split & Stack views with divider
        ├── SliderView.tsx      # Wipe H/V, Fade & Diff overlay
        ├── ImagePane.tsx       # Dropzone, corner labels & actions
        ├── FloatingDock.tsx    # Bottom toolbar & Overlay controls
        └── Toast.tsx           # Status, error & HEIC notices
```

## License

Copyright (c) 2026 Vespurn Studios. Built by [NN-Coder](https://github.com/NN-Coder/image-comparator). See [LICENSE](LICENSE) for details.
