## 🔁 NEW PROMPT — Feature Expansion / Changes

> Based on the previously defined application, I want to **extend the app with advanced file operations and interaction features**.
>
> New requirements to add:
>
> ### 1. Upload & Import
>
> * Ability to **upload / import files and folders** into the app
> * Drag-and-drop support for files and folders
> * Visual upload progress and confirmation
>
> ### 2. Right-Click Context Menu (Dedicated UI)
>
> * Custom **right-click context menu UI** (not OS default)
> * Context menu options should change based on:
>
>   * File type
>   * Folder vs file
>   * Multiple selection
>
> Context menu actions may include:
>
> * Open
> * Open with (choose viewer)
> * Rename
> * Delete
> * Copy / Cut / Paste
> * Move
> * Duplicate
> * Properties / File info
>
> ### 3. Full File Operations Support
>
> * Create, rename, move, copy, delete files and folders
> * Multi-select operations
> * Undo / redo for file actions (if feasible)
> * Safe delete (trash) vs permanent delete
>
> ### 4. Advanced Viewing Features
>
> * PDF:
>
>   * Search within document
>   * Page thumbnails
>   * Bookmarks
> * Video:
>
>   * Playback speed control
>   * Frame stepping
>   * Subtitle support (if available)
> * Image / GIF:
>
>   * Zoom, pan, rotate
>   * Slideshow mode
>   * Metadata display (resolution, size)
>
> ### 5. UX & Interaction Enhancements
>
> * Keyboard shortcuts for common actions
> * Status bar showing file details
> * Context-aware UI feedback (loading, errors, empty states)
> * Smooth transitions and animations
>
> ### 6. Architecture Expectations
>
> * Maintain clean separation between:
>
>   * File system logic
>   * UI components
>   * Viewer logic
> * Context menu and file operations should be **modular and extensible**
> * Follow desktop app best practices using Electron + React
>
> Please:
>
> * Update the architecture to support these features
> * Suggest data structures and state management approaches
> * Provide example implementations for context menus and file operations
> * Ensure all new features integrate cleanly with the existing app design

---
