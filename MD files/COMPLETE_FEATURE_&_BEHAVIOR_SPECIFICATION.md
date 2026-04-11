# 🚀 PERSONAL FILE MANAGER & MEDIA APP

## (Complete Feature & Behavior Specification)

## 🧭 CORE APP STRUCTURE

### 📁 File Explorer

* Folder-based navigation (proper hierarchy)
* Single-click → select item
* Double-click → open item
* Clicking empty space → unselect everything
* Selection behavior consistent across all sections

---

## 🧱 LEFT PANEL (SIDEBAR SECTIONS)

### 🏠 Home

* Suggested Folders
* Suggested Files
* Suggestions based on:

  * Recently opened files
  * Frequently accessed items
  * Starred items
* Click opens file normally

### 📂 All Files

* Full file system explorer
* Primary working area
* Supports all file operations

### 🎞 Reels

* Aggregates **all video files** across all folders
* Instagram-style vertical video feed
* Auto-play focused video
* Loop enabled by default
* Lazy loading & performance optimized
* Right-click menu supported
* Fixed interaction bug:

  * Single click → play / pause
  * Double click → add to starred
  * No event collision

### 🕘 Recent

* Shows recently opened files
* Sorted by most recent
* Persistent across app restarts

### ⭐ Starred

* Star / unstar files & folders
* Persistent favorites
* Accessible from anywhere

### 🗑 Trash

* Deleted files go here (soft delete)
* Right-click menu override:

  * Restore
  * Delete Forever
* Multi-select supported
* Delete Forever is permanent & isolated to Trash

---

## 🖱 SELECTION & INTERACTION RULES

* Click item → select
* Click empty space → unselect
* Multi-select supported
* Selection state updates instantly
* Selection logic consistent across:

  * Home
  * All Files
  * Recent
  * Starred
  * Trash

---

## 🧊 RIGHT-CLICK CONTEXT MENU (GLASS UI)

### 🎨 Design

* Glassmorphism UI
* Frosted blur
* Smooth hover animations
* Responsive micro-interactions

### 🧾 Header (Non-clickable)

* ITEM TYPE (FILE / FOLDER)
* NAME IN CAPITAL LETTERS
* FILE LOCATION PATH

---

### 📜 MENU STRUCTURE

```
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

## ⚙ FILE OPERATIONS (ALL SECTIONS)

* Rename
* Download
* Make a Copy (auto-increment naming)
* Move
* Delete → moves to Trash
* Multi-select delete supported
* Lock:

  * Prevent rename / move / delete
  * Persistent across restarts
* Add Shortcut (reference, not duplicate)
* Add to Starred

---

## 🖼 IMAGE & GIF HANDLING

### Images

* Open in dedicated viewer
* Zoom
* Pan
* Fullscreen

### GIFs

* **Static thumbnail in explorer**
* NO auto-animation before open
* Animate only when opened
* Viewer overlay closes on outside click

---

## 🎥 VIDEO FEATURES

### Video Viewer

* Play / pause
* Playback speed
* Scrubbing
* Looping
* Fullscreen

### Time Display

* Fixed format: `hh:mm:ss`
* Leading zeros handled correctly

### Timeline Hover Preview (Ultra Smooth)

* Hover timeline → frame preview
* Uses offscreen video + canvas
* Cached frames
* No playback interruption
* Works in:

  * Video Viewer
  * Reels

---

## 📄 PDF VIEWER

### Fixes

* PDF now renders correctly
* Scrolling enabled (mouse, trackpad, scrollbar)

### Viewing Features

* Page navigation
* Zoom
* Smooth scrolling

---

## ✍ PDF ANNOTATION SYSTEM (ADVANCED)

### Drawing Tools

* Pen
* Marker (semi-transparent)
* Pencil
* Laser Pointer (temporary, non-destructive)

### Page Management

* Insert blank page between pages
* Navigate inserted pages smoothly

### Bookmarks

* Bookmark pages
* Dedicated bookmark panel
* Quick navigation

### Page Selection & Export

* Select multiple pages
* Merge selected pages into:

  * PDF
  * PPT
* Save or share merged file

### Save Behavior

* On annotation change:

  * Ask user:

    * Replace existing file
    * Save as new file
* Explicit confirmation required
* Annotations kept separate until save

---

## 🪟 VIEWER OVERLAY BEHAVIOR (ALL FILE TYPES)

* Double-click → open viewer
* Click outside file content → close viewer
* Click inside file → no close
* Viewer controls do not trigger close
* Close button (❌) still available
* Consistent with select / unselect logic

---

## 🧠 PERFORMANCE & ARCHITECTURE RULES

* No file duplication
* Lazy loading for media
* Caching for previews
* Modular viewers per file type
* Context-aware menus
* Trash behavior isolated
* Undo-safe design where applicable
* Desktop-grade UX consistency


