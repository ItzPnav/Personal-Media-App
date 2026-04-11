## 🔁 EXTENSION — Context Menu Layout & Hierarchy

> Update the **right-click context menu UI structure** to follow the exact hierarchical layout below, while keeping the existing glassmorphism style, hover animations, and app behavior unchanged.
>
> ### Context Menu Header
>
> * The top section of the menu should display:
>
>   * **ITEM TYPE** (e.g., `FOLDER` or `FILE`)
>   * **File / Folder Name** in **CAPITAL LETTERS**
>   * **File Location / Path** (subtle, secondary text)
> * This header is **informational only** (non-clickable)
>
> ---
>
> ### Context Menu Actions (Structure)
>
> ```
> ├── Open
> ├── Download
> ├── Rename
> ├── Make A Copy
> ├── File Information
> │   ├── Details
> │   ├── Lock
> │   └── Show File Location
> ├── Organize
> │   ├── Add Shortcut
> │   ├── Add To Starred
> │   └── Move
> └── Move To Trash
> ```
>
> ### Behavior Rules
>
> * Nested menus should:
>
>   * Open smoothly on hover
>   * Follow the same glass UI style
>   * Close automatically when clicking outside
> * Menu items should be **context-aware**:
>
>   * Disable or hide unsupported actions based on item type
> * “Move To Trash” should be visually distinct (subtle warning styling)
>
> ### UX & Design Constraints
>
> * Maintain:
>
>   * Glassmorphism visuals
>   * Smooth hover animations
>   * Responsive interaction feedback
> * Do **not** modify:
>
>   * Existing file explorer layout
>   * Viewer components
>   * Selection behavior
>
> ### Architecture Notes
>
> * Implement menu structure using a **data-driven configuration**
> * Ensure menu hierarchy is easily extendable for:
>
>   * Trash Bin overrides
>   * Multi-select actions
>   * File-type–specific menus
>
> Please:
>
> * Update the context menu rendering logic to match this structure exactly
> * Ensure clean separation between menu data, UI rendering, and action handlers
