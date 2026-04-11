## 🔧 FIX — PDF Reading Not Working

```
Fix the PDF reading functionality in the application. PDF files are currently not opening or rendering correctly when selected or opened. Ensure that PDF files open reliably in a dedicated PDF viewer and display their content properly.
```

### Expected Behavior

```
- Double click (or Open action) on a PDF file should:
  → Open a dedicated PDF viewer
  → Render the PDF pages correctly

- The viewer should support:
  → Page navigation
  → Zoom in / zoom out
  → Smooth scrolling
```

### Implementation Requirements

```
- Use a reliable PDF rendering library (e.g., pdf.js)
- Ensure the PDF file path or buffer is passed correctly to the viewer
- Handle both local file paths and file URLs properly
```

### Error Handling

```
- If a PDF fails to load, show a clear error state instead of a blank screen
- Log or surface loading errors for debugging
```

### Integration Constraints

```
- This fix should not affect image, video, or GIF viewers
- Viewer routing and file-type detection logic must remain unchanged
- Ensure PDFs work consistently across all sections (Home, All Files, Recent, Starred)
```

---
---
## 🔧 FIX + FEATURE — PDF Viewer Scrolling & Annotations

### ✅ Fix — Enable PDF Scrolling

```
Fix the PDF viewer so that scrolling is properly supported. The PDF is currently rendered but cannot be scrolled. Ensure users can scroll vertically through all pages using mouse wheel, trackpad, and scrollbar. Scrolling should be smooth and work correctly at different zoom levels.
```

---

### ✨ Feature — Advanced PDF Annotation & Editing

```
Add a full-featured PDF annotation system to the PDF viewer.
```

#### Annotation Tools

```
Provide the following annotation tools:
- Pen (freehand drawing)
- Marker (semi-transparent highlight)
- Pencil (thin, light strokes)
- Laser Pointer (temporary pointer that fades automatically, similar to GoodNotes / PowerPoint)
```

#### Page Management

```
Allow users to:
- Insert a new blank page between existing pages for writing or annotation
- Navigate pages easily after insertion
```

#### Bookmarks

```
Implement page bookmarking:
- Allow users to bookmark specific pages
- Display bookmarked pages in a dedicated panel
- Allow quick navigation to bookmarked pages
```

#### Page Selection & Export

```
Allow users to:
- Select one or more pages
- Merge selected pages into:
  → A new PDF
  → A PPT file
- Save the merged file locally or share it
```

---

### 💾 Save & Conflict Handling (Important)

```
When annotations or edits modify a PDF, prompt the user with the following options:
- Replace the existing file
- Save as a new file

Ensure the user explicitly confirms the action before overwriting any file.
```

---

### UX & Behavior Requirements

```
- Annotation actions should feel responsive and natural
- Drawing must remain accurate across zoom levels
- Laser pointer should not permanently modify the PDF
- Undo / redo should be supported for annotation actions
```

---

### Architecture Notes

```
- Keep annotations separate from the original PDF until save confirmation
- Ensure annotation data can be flattened into the PDF when exporting
- Do not affect PDF viewing performance when annotations are disabled
```
