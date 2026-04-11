# 🎬 Reels Section (Video Feed)

```
Add a new section called 'Reels' in the left panel navigation. The Reels section should aggregate all video files present across all folders in the app and display them in a vertical, scrollable feed similar to Instagram Reels.
```

### Reels Behavior

```
In the Reels section, automatically scan and collect all supported video files (e.g., mp4, mkv, webm) from all directories without duplicating file data. Display each video as a full-card item in a continuous vertical feed.
```

### Playback Rules

```
Implement auto-play behavior for Reels. The currently focused video should auto-play while others are paused. Videos should loop by default and pause when they leave the viewport.
```

### Interaction Rules

```
Allow users to interact with each Reel:
- Single click toggles play/pause
- Double click toggles starred state
- Right-click opens the standard glassmorphism context menu
```

### UI & UX

```
Ensure the Reels UI is immersive and minimal:
- Full-width video cards
- Smooth vertical scrolling
- Subtle overlays for controls
- Display file name and location unobtrusively
```

### Performance & Architecture

```
Optimize the Reels section for performance:
- Lazy load videos
- Avoid loading all videos into memory at once
- Use intersection observers or equivalent logic for auto-play control
```

### Integration Constraints

```
Ensure the Reels section:
- Does not modify the existing folder structure
- Respects starred, recent, and trash states
- Reflects file deletions or moves immediately
```

---

# Reels double click issue fix

## 🔧 FIX — Double Click vs Single Click Conflict in Reels

```
Fix the interaction conflict in the Reels section where double-clicking a video triggers both the single-click (play/pause) action and the double-click (add to starred) action simultaneously.
```

### Expected Behavior

```
- Single click on a Reel:
  → Toggle play / pause only

- Double click on a Reel:
  → Toggle starred state only
  → Must NOT trigger play / pause
```

### Implementation Rules

```
- Ensure single-click actions are delayed or debounced so they do not execute when a double-click is detected
- Prevent event propagation or handler overlap between click and double-click events
- Ensure behavior is consistent across all video items in the Reels section
```

### UX Constraints

```
- Interactions must feel instant and natural
- No visible delay for single-click play/pause
- No accidental toggling of playback when starring a video
```

### Architecture Notes

```
- Handle click and double-click logic explicitly rather than relying on default browser behavior
- Keep the solution modular so it can be reused in other video-based views if needed
```


