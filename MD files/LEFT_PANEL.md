## 🔁 EXTENSION — Left Panel Navigation Sections

> Extend the **left panel (sidebar) navigation** with additional sections while preserving the existing layout, styling, and behavior.
>
> ### 1. Home Section
>
> * Add a **Home** section at the top of the left panel
> * The Home view should display:
>
>   * **Suggested Folders**
>   * **Suggested Files**
> * Suggestions should be based on:
>
>   * Frequently accessed items
>   * Recently opened items
>   * Starred items (optional weighting)
> * Suggested items should be clickable and open normally in the viewer
>
> ### 2. All Files Section
>
> * Keep the existing **All Files** section unchanged
> * This section should continue to act as the primary file explorer
>
> ### 3. Reels Section
> * Add a **Reels** section in the left panel
> * Display all video files in a vertical, scrollable feed
> * Implement auto-play, interaction, and performance rules as previously defined
>
>
> ### 4. Recent Section
>
> * Add a **Recent** section in the left panel
> * Display a list of files that were **opened recently**
> * Order items by most recently opened
> * Persist recent history across app restarts
> * Clicking a recent item should open it directly
>
> ### 5. Starred Section
>
> * Keep the existing **Starred** section unchanged
> * Ensure starred items remain accessible and consistent with new sections
>
> ### 6. Trash Section
>
> * Keep the existing **Trash** section unchanged
> * Ensure Trash-specific right-click behavior remains isolated
>
> ### UX & Behavior Rules
>
> * Only one section should be active at a time
> * Active section should be visually highlighted
> * Switching sections should not reset global UI state unnecessarily
> * Empty states should be handled gracefully for Home and Recent
>
> ### Architecture Notes
>
> * Implement sections using a **route- or state-based view system**
> * Suggested and Recent data should be derived from usage metadata, not duplicated files
> * Ensure sidebar sections are easily extendable in the future
>
> Please:
>
> * Update navigation logic to support these sections
> * Suggest data models for tracking recent and suggested items
> * Ensure performance remains stable with large file sets


