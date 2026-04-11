## 1️⃣ What you’re basically building (mental model)

Think of it as a **mini personal file explorer + media viewer**.

Core features:

* Folder tree (like File Explorer)
* Double-click file → opens in **its own viewer UI**
* Supports:

  * 📄 PDFs
  * 🎥 Videos
  * 🖼 Images
  * 🎞 GIFs
* Keyboard + mouse friendly
* Fast open, no drama

---

## 2️⃣ Architecture (simple but scalable)

### 🧠 High-level structure

```
YourApp
│
├── File Explorer (left / main)
│   ├── Folder view
│   ├── File list
│
├── Viewers (right / modal / new page)
│   ├── PDF Viewer
│   ├── Video Player
│   ├── Image Viewer
│   ├── GIF Viewer
│
└── File System Layer
    └── Reads folders & files
```

Key idea:
👉 **Explorer doesn’t care what file it is**
👉 **Viewer is decided by file type**

---

## 3️⃣ Tech stack (best choice for *you*)

Since you’re CS + already doing web stuff:

### ⭐ BEST OPTION: **Electron + React**

This gives you:

* Real folder access
* Desktop app feel
* HTML/CSS UI freedom
* Runs on Windows/macOS/Linux

**Stack**

* Electron → Desktop + file system
* React → UI
* Node.js → Read folders/files

Alternative (later):

* **Tauri** (lighter, faster)
* **Flutter** (harder file handling)

👉 Start with **Electron**. No debate.

---

## 4️⃣ Folder structure (clean & future-proof)

```
src/
│
├── main/              # Electron main process
│   └── fileSystem.js
│
├── renderer/          # React app
│   ├── components/
│   │   ├── FileExplorer/
│   │   ├── FileItem/
│   │   └── FolderItem/
│   │
│   ├── viewers/
│   │   ├── PdfViewer.jsx
│   │   ├── VideoViewer.jsx
│   │   ├── ImageViewer.jsx
│   │   └── GifViewer.jsx
│   │
│   ├── utils/
│   │   └── fileType.js
│   │
│   └── App.jsx
│
└── preload.js
```

This structure is 🔥 and interview-ready.

---

## 5️⃣ File type → Viewer mapping (core logic)

```js
function getViewerType(fileName) {
  if (fileName.endsWith(".pdf")) return "PDF";
  if (fileName.match(/\.(mp4|mkv|webm)$/)) return "VIDEO";
  if (fileName.match(/\.(jpg|png|jpeg)$/)) return "IMAGE";
  if (fileName.endsWith(".gif")) return "GIF";
  return "UNKNOWN";
}
```

On **double-click**:

```js
openViewer(getViewerType(file.name), file.path);
```

---

## 6️⃣ Each file gets its own UI (important 🔑)

### 📄 PDF Viewer

* Use `pdfjs-dist`
* Zoom, page navigation

### 🎥 Video Viewer

* Native `<video>` tag
* Playback speed, seek bar

### 🖼 Image Viewer

* Zoom
* Pan
* Fullscreen

### 🎞 GIF Viewer

* Autoplay
* Pause
* Frame control (optional)

Each viewer = **separate component**
That’s what makes this app feel *premium*.

---

## 7️⃣ UX ideas (small things = big quality)

* Double click → open
* Single click → select
* Breadcrumb path (like `C:/Videos/Anime`)
* Keyboard shortcuts:

  * Enter → open
  * Backspace → go up
* Dark mode (please do this 😌)

---

## 8️⃣ MVP roadmap (DO THIS IN ORDER)

### Phase 1 (2–3 days)

* Electron setup
* Read folders
* Show file list
* Double click → console log file

### Phase 2

* Open Image + Video
* Basic UI

### Phase 3

* PDF viewer
* Folder navigation
* Clean layout

### Phase 4

* Polish
* Animations
* Keyboard shortcuts

---

## 9️⃣ Why this project is actually 🔥 for YOU

* Not a tutorial clone
* Solves *your* problem
* Shows:

  * File systems
  * Component design
  * UX thinking
  * Real-world engineering

This is the kind of project that **separates average devs from solid ones**.

---

