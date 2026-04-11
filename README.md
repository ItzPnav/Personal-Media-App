# 📂 OmniView Explorer
### Modern Desktop File Manager & Media Workspace

<div align="center">

![Platform](https://img.shields.io/badge/Platform-Electron-blue?style=for-the-badge)
![UI](https://img.shields.io/badge/UI-React%20%2B%20TypeScript-purple?style=for-the-badge)
![Style](https://img.shields.io/badge/Style-Glassmorphism-green?style=for-the-badge)
![Media](https://img.shields.io/badge/Media-Video%20%7C%20PDF%20%7C%20Images-orange?style=for-the-badge)
![Build](https://img.shields.io/badge/Build-Vite-yellow?style=for-the-badge)

</div>

---

## 📌 Overview

**OmniView Explorer** is a desktop-first personal file manager and media workspace that combines traditional file exploration with modern media consumption and productivity tools.

> ⚠️ This is **NOT a clone of a system file explorer**  
> ✅ It is a **media-first productivity app** for power users.

### Built With
- Electron + React + TypeScript
- Glassmorphism UI
- Advanced PDF Annotation
- Instagram-style Reels
- Smart File Operations

---

## 📚 Documentation Quick Links

- **COMPLETE_FEATURE_&_BEHAVIOR_SPECIFICATION.md** – Full feature spec  
- **LEFT_PANEL.md** – Sidebar navigation  
- **RIGHT_CLICK_MENU.md** – Context menu structure  
- **REELS_FEATURE.md** – Video feed logic  
- **PDF_VIEW_FIX.md** – PDF viewer & annotations  
- **FUNCTIONALITIES.md** – File operations  
- **COMPLEX_PROMPT_STRUCTURE.md** – Contribution rules  

---

## 🧠 Architecture

```

    User Interaction
            |
    Electron App Shell
            |
┌──────────────────────────────┐
│        Main Process          │
│        (Node.js APIs)        │
├──────────────────────────────┤
│ • File System                │
│ • Trash Handling             │
│ • Native Dialogs             │
└───────────────┬──────────────┘
                │ IPC
┌───────────────▼──────────────┐
│      Renderer (React)        │
├──────────────────────────────┤
│ UI Layers:                   │
│ • Sidebar                    │
│ • Explorer                   │
│ • Reels                      │
│ • Viewers                    │
│                              │
│ Specialized Viewers:         │
│ • Video                      │
│ • PDF                        │
│ • Image                      │
│ • GIF                        │
│                              │
│ Shared Systems:              │
│ • Selection                  │
│ • Context Menu               │
│ • Starred                    │
│ • Recent                     │
│ • Trash                      │
└──────────────────────────────┘

```

### Design Principles
- Main process handles filesystem logic
- Renderer handles UI & state
- Viewers are isolated modules
- Context menus are data-driven
- Reels references files (no duplication)

---

## 🚀 Features

### ✨ Smart Navigation

- 🏠 **Home** – Suggested files
- 📂 **All Files** – Folder explorer

> **Note:** Uploaded files are physically copied to `C:\pnav\extra\my media storage (FRAGILE)` by default. This ensures content persists across restarts; the virtual file entry is saved in localStorage but the actual data lives on disk.

- 🎞 **Reels** – Video feed
- 🕰 **Recent** – Recently opened
- ⭐ **Starred** – Favorites
- 🗑 **Trash** – Soft delete & restore

---

### 📂 Supported File Types

| Type | Extensions | Features |
|----|----|----|
| 📄 PDF | `.pdf` | Zoom, annotate, bookmarks |
| 🎥 Video | `.mp4 .mkv .webm` | Speed, scrub, hover preview |
| 🖼 Image | `.jpg .png .jpeg` | Zoom, pan |
| 🎞 GIF | `.gif` | Static preview → animated open |

---

### 🎨 Glassmorphism UI
- Frosted blur context menus
- Smooth hover animations
- Context-aware actions
- Nested menus

---

### ✅ Advanced PDF Annotation
- Pen / Marker / Pencil
- Laser pointer (temporary)
- Insert blank pages
- Bookmarks
- Export to PDF / PPT

---

### 🎬 Reels Section
- Auto-play focused video
- Vertical scroll
- Loop playback
- Lazy loading
- Single click → play/pause
- Double click → star

---

### 📦 File Operations

```

Open
Download
Rename
Make a Copy
File Information
├─ Details
├─ Lock
└─ Show File Location
Organize
├─ Add Shortcut
├─ Add to Starred
└─ Move
Move to Trash

````

---

## ⚙️ Tech Stack

| Layer | Tech |
|-----|-----|
| Desktop | Electron |
| Frontend | React + TypeScript |
| Build | Vite |
| Styling | CSS Modules + Glassmorphism |
| FS | Node.js fs |
| PDF | pdf.js |
| State | React Context |

---

## 📦 Installation

### Prerequisites
- Node.js 18+
- npm / yarn

### Development
```bash
git clone <repo-url>
cd omniview-explorer
npm install
npm run dev
````

### Production

```bash
npm run build
npm run package
```

---

## 🎯 Core Goals

* Fast navigation
* Rich media viewing
* Modern interactions
* Safe file handling
* Extensible architecture

---

## 📋 File Interaction Rules

| Action               | Result    |
| -------------------- | --------- |
| Single click         | Select    |
| Double click         | Open      |
| Empty space click    | Unselect  |
| Multi-select         | Supported |
| Outside viewer click | Close     |

---

## ⚡ Performance Principles

* Lazy loading
* Frame caching
* Zero file duplication
* Modular viewers
* Context-isolated logic

---

## 🛠 Development Status

🚀 **Active development – core complete**

### Completed

* Sidebar navigation
* Glass UI
* Reels
* PDF annotations
* File ops
* Starred & Recent
* Trash restore

### Planned

* Search
* Keyboard shortcuts
* Plugin system
* Cloud sync

---

## 🤝 Contributing

Follow **COMPLEX_PROMPT_STRUCTURE.md**

Contribution Types:

* EXTENSION
* FIX
* FEATURE
* INTERACTION
* DATA

---

## 📜 License

MIT License - use freely with attribution.

---

## ❤️ Made with passion

**A modern file manager done right.**
Built for power users.


