### ✏️ Rename
```
Implement the 'rename' functionality for files and folders. When the 'Rename' action is triggered from the context menu, prompt the user for a new name and update the file item in the state. Ensure the UI reflects the name change.
```
---

### 📥 Download

```
Implement the 'Download' functionality for files and folders. When the 'Download' action is triggered from the context menu, allow the user to choose a destination and copy the selected file or folder to that location. Show a visual progress indicator and confirm completion.
```

---

### ℹ️ Details

```
Implement the 'Details' functionality under 'File Information'. When triggered, display a detailed information view for the selected file or folder, including name, type, size, created date, modified date, and location. Ensure the view is read-only and updates correctly for multi-selection.
```

---

### 🔒 Lock

```
Implement the 'Lock' functionality under 'File Information'. When the 'Lock' action is enabled, prevent the file or folder from being renamed, moved, deleted, or modified. Visually indicate the locked state and ensure restrictions persist across app restarts.
```

---

### 📍 Show File Location

```
Implement the 'Show File Location' functionality. When triggered from the context menu, open the file explorer view and highlight the selected file or folder in its original directory.
```

---

### 📄 Make a Copy

```
Implement the 'Make a Copy' functionality for files and folders. When triggered, create a duplicate of the selected item in the same directory with an auto-incremented name (e.g., "File (1)"). Update the state and reflect the new item in the UI immediately.
```

---

### 🔗 Add Shortcut

```
Implement the 'Add Shortcut' functionality. When triggered, create a shortcut reference to the selected file or folder in a designated shortcuts section without duplicating the original data. Ensure the shortcut stays linked to the source item.
```

---

### ⭐ Add to Starred

```
Implement the 'Add to Starred' functionality. When triggered, mark the selected file or folder as starred, persist this state, and ensure it appears in the Starred section. Allow toggling the starred state from both the context menu and UI indicators.
```

---

### 📦 Move

```
Implement the 'Move' functionality for files and folders. When triggered from the context menu, prompt the user to select a destination directory and move the selected item accordingly. Update both the file system and application state to reflect the change.
```

---

### 📂 Folder Selection Behavior

```
Implement folder selection behavior in the file explorer. A single click on a folder should select that folder and update the selection state. Clicking on empty space (any area other than a folder item container) should clear the current selection and unselect all folders. Ensure the UI updates immediately and the behavior is consistent across all sections (Home, All Files, Recent, Starred, and Trash).
```

---

### 🗑️ Multi-Select Delete (Home, All Files, Recent, Starred)

```
Implement multi-select delete functionality across the Home, All Files, Recent, and Starred sections. Allow users to select multiple files and/or folders and delete them using the context menu or delete action. Deleted items should be moved to the Trash Bin, not permanently removed. Ensure the selection state updates correctly, the UI reflects the removal immediately, and the operation behaves consistently across all supported sections.
```

---

### ❌ Fix “Delete Forever” in Trash Bin

```
Fix and finalize the 'Delete Forever' functionality in the Trash Bin section. When triggered for one or multiple selected items, permanently remove them from the file system and application state. Ensure the action cannot be undone, updates the UI immediately, clears the selection, and does not affect items outside the Trash Bin. Confirm that this behavior is isolated strictly to the Trash context.
```

---
