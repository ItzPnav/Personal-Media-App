

# 📘 README / PRODUCT DOCUMENT

## Project Name

**Personal File Manager & Media Workspace**

## Overview

This application is a **desktop-first personal file manager and media workspace** designed to combine traditional file exploration with modern media consumption and editing features. It supports advanced interaction patterns, rich media viewing, and productivity-focused workflows while maintaining a clean, consistent UX.

This is **not a clone of an OS file explorer**.
It is a **media-first productivity app** built for power users.

---

## Core Goals

* Fast, intuitive file navigation
* Rich media viewing (Video, GIF, Image, PDF)
* Modern interaction patterns (Reels, glass UI, hover previews)
* Safe file operations (Trash, confirmation flows)
* Extensible architecture for future growth

---

## Supported File Types

* 📄 PDF
* 🎥 Video (mp4, mkv, webm)
* 🖼 Images (jpg, png, jpeg)
* 🎞 GIF (static preview, animated on open)

---

## Application Sections

### 🏠 Home

* Suggested folders and files
* Suggestions based on:

  * Recently opened
  * Frequently accessed
  * Starred items

### 📂 All Files

* Full folder-based file explorer
* Primary working area
* All file operations supported

### 🎞 Reels

* Aggregated video feed from all folders
* Vertical, scrollable, auto-playing videos
* Loop enabled
* Optimized for performance
* Interaction rules:

  * Single click → play / pause
  * Double click → add/remove starred

### 🕘 Recent

* Recently opened files
* Persistent across restarts

### ⭐ Starred

* Favorite files and folders
* Persistent state

### 🗑 Trash

* Soft-deleted files
* Restore or Delete Forever
* Trash-specific right-click menu

---

## File Interaction Rules

| Action               | Behavior     |
| -------------------- | ------------ |
| Single click         | Select       |
| Double click         | Open         |
| Click empty space    | Unselect     |
| Multi-select         | Supported    |
| Outside viewer click | Close viewer |

Consistent across **all sections**.

---

## Context Menu (Right Click)

### Design

* Glassmorphism UI
* Frosted blur
* Smooth hover animations
* Context-aware items

### Menu Structure

```
FOLDER / FILE
NAME (CAPS)
PATH

├── Open
├── Download
├── Rename
├── Make A Copy
├── File Information
│   ├── Details
│   ├── Lock
│   └── Show File Location
├── Organize
│   ├── Add Shortcut
│   ├── Add To Starred
│   └── Move
└── Move To Trash
```

---

## Media Viewing Features

### Video

* hh:mm:ss time display
* Playback speed
* Scrubbing
* Hover frame preview (canvas-based)
* Works in Viewer & Reels

### Images

* Zoom, pan, fullscreen

### GIF

* Static thumbnail in explorer
* Animated only when opened

---

## PDF Viewer & Annotation

### Viewing

* Scrollable pages
* Zoom
* Page navigation

### Annotation Tools

* Pen
* Marker
* Pencil
* Laser pointer (temporary)

### Editing

* Insert pages
* Bookmark pages
* Select & merge pages
* Export as PDF or PPT

### Save Behavior

* Prompt user:

  * Replace existing file
  * Save as new file
* Explicit confirmation required

---

## Performance Principles

* Lazy loading
* Frame caching
* No file duplication
* Modular viewers
* Context-isolated logic (Trash, Reels)

---

## Status

🚀 **Active development — feature complete core**

---

# 🏗 ARCHITECTURE DIAGRAM

```
┌───────────────────────────┐
│        Electron App       │
│                           │
│  ┌─────────────────────┐  │
│  │     Main Process    │  │
│  │  (Node.js APIs)     │  │
│  │                     │  │
│  │  - File system      │  │
│  │  - Trash handling   │  │
│  │  - Native dialogs   │  │
│  └─────────▲───────────┘  │
│            │ IPC          │
│  ┌─────────┴───────────┐  │
│  │   Renderer (React)  │  │
│  │                     │  │
│  │  UI Layers:         │  │
│  │  ├── Sidebar        │  │
│  │  ├── Explorer       │  │
│  │  ├── Reels          │  │
│  │  ├── Viewers        │  │
│  │                     │  │
│  │  Viewers:           │  │
│  │  ├── Video Viewer   │  │
│  │  ├── PDF Viewer     │  │
│  │  ├── Image Viewer   │  │
│  │  └── GIF Viewer     │  │
│  │                     │  │
│  │  Shared Systems:    │  │
│  │  ├── Selection      │  │
│  │  ├── Context Menu   │  │
│  │  ├── Starred        │  │
│  │  ├── Recent         │  │
│  │  └── Trash          │  │
│  └─────────────────────┘  │
└───────────────────────────┘
```

### Key Design Rules

* **Main process** handles filesystem
* **Renderer** handles UI & state
* Viewers are **isolated modules**
* Context menus are **data-driven**
* Reels is an **aggregation layer**, not duplication

---

