# 🎵 My Music Notebook

A fully client-side React single-page application for musicians to organise their vocal tabs, chord sheets, song structures, and performance notes — all in one dark-themed, mobile-friendly notebook.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [App Architecture](#app-architecture)
  - [Page 1 – Vocalist Roster](#page-1--vocalist-roster)
  - [Page 2 – Song List](#page-2--song-list)
  - [Page 3 – Song Detail / Tab Sheet](#page-3--song-detail--tab-sheet)
- [Data Model](#data-model)
- [Components](#components)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Design Decisions](#design-decisions)
- [Keyboard Shortcuts](#keyboard-shortcuts)

---

## Overview

**My Music Notebook** is a single-file React app (`App.jsx`) that lets you keep track of vocalists, their songs, full chord/tab arrangements, and live performance notes. Everything lives in memory via React state — there is no backend, no database, and no `localStorage`. The app resets on page refresh, making it ideal for use as an embedded tool (e.g. inside a Claude artifact) or as a launchpad for adding persistence later.

---

## Features

| Category | What it does |
|---|---|
| **Vocalist management** | Add, rename (inline), and delete vocalists. Deleting a vocalist also removes all their songs. |
| **Song management** | Add, delete, and browse songs per vocalist. Each song shows its key, time signature, and BPM at a glance. |
| **Full tab sheet** | Every song has a complete detail page with all metadata inline-editable. |
| **Chord chips** | A tag/pill system to list the chords used in a song. Add or remove individual chords. |
| **Song structure editor** | Build an arrangement out of named sections (Intro, Verse, Chorus, Bridge, etc.). Each section holds a chord progression and a full lyrics block. Sections can be reordered with ↑/↓ buttons and deleted with inline confirmation. |
| **Performance notes** | A freeform textarea for notes like dynamics, key-change cues, capo quirks, and stage reminders. |
| **Inline editing everywhere** | Click any piece of text to edit it. A pencil icon (✏️) appears on hover as a visual hint. Press **Enter** to save, **Escape** to cancel. |
| **No modals, no popups** | All confirmations (delete vocalist, delete song, delete section) are handled inline on the card itself — no `alert()`, `confirm()`, or modal dialogs. |
| **Seed data** | The app starts pre-populated with 2 vocalists and 5 songs (including realistic lyrics, chord progressions, keys, BPMs, and capo positions) so you can explore the UI immediately. |
| **Empty states** | Friendly emoji-based illustrations appear when there are no vocalists or no songs yet. |
| **Mobile-friendly** | Full-width cards, large tap targets (≥ 44 px), no horizontal scroll. |

---

## App Architecture

Navigation is managed with a single `currentView` state object (no routing library):

```js
{ page: 'vocalists' | 'songs' | 'song-detail', vocalistId, songId }
```

### Page 1 – Vocalist Roster

The home page. Shows a scrollable list of vocalist cards.

- Each card displays: **vocalist name** + **number of songs**.
- Click a card → go to that vocalist's song list (Page 2).
- **+ Add Vocalist** — expands an inline input field. Press **Enter** or click ✓ to save. Press **Escape** or click ✗ to cancel.
- **Trash icon** on hover → shows an inline `"Delete all? Yes / No"` confirmation directly on the card.

---

### Page 2 – Song List

A filtered list of songs belonging to the selected vocalist.

- **Back** button → returns to Page 1.
- **Vocalist name** at the top is inline-editable (click to edit).
- Song cards show: **title**, **key**, **time signature**, and **BPM**. Capo position appears if set.
- Click a song card → go to the song's tab sheet (Page 3).
- **+ Add Song** → inline input to enter a title. New songs are created with sensible defaults (C Major, 4/4, 120 BPM, no capo).
- **Trash icon** on each card → inline delete confirmation.

---

### Page 3 – Song Detail / Tab Sheet

The core editor. All fields are individually inline-editable.

| Field | Type | Notes |
|---|---|---|
| **Song Title** | Text (h1) | Prominent, large header |
| **Vocalist** | Display only | Not editable here |
| **Key** | Text | e.g. `G Major`, `C# Minor` |
| **Time Signature** | Text | e.g. `4/4`, `6/8`, `3/4` |
| **Tempo / BPM** | Number | Beats per minute |
| **Capo** | Number | `0` = no capo |
| **Chords Used** | Tag list | Add chips with **+ Add Chord**; remove each with × |
| **Song Structure** | Section list | See below |
| **Performance Notes** | Textarea | Freeform notes for live performance |

#### Song Structure Sections

Each section contains:
- **Label** — inline-editable (e.g. `Intro`, `Verse 1`, `Bridge`)
- **Chord Progression** — inline-editable monospace text (e.g. `G - Em - C - D`)
- **Lyrics** — resizable textarea, inline-editable
- **↑ / ↓** buttons to reorder sections
- **× delete** button with inline `"Delete? Yes / No"` confirmation

The **+ Add Section** button appends a blank section at the bottom.

---

## Data Model

```js
// A vocalist
vocalist: {
  id: string,          // generated with Date.now() + Math.random()
  name: string
}

// A song
song: {
  id: string,
  vocalistId: string,  // foreign key → vocalist.id
  title: string,
  key: string,         // e.g. "G Major"
  timeSignature: string, // e.g. "4/4"
  bpm: number,
  capo: number,        // 0 = no capo
  chordsUsed: string[], // e.g. ["G", "Em", "C", "D"]
  sections: section[],
  performanceNotes: string
}

// A song section
section: {
  id: string,
  label: string,       // e.g. "Verse 1"
  chords: string,      // e.g. "G - Em - C - D"
  lyrics: string       // multi-line lyrics text
}
```

ID generation pattern used throughout:

```js
const genId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
```

---

## Components

All components are defined in the single `App.jsx` file. Here is a quick reference:

| Component | Purpose |
|---|---|
| `App` | Root component. Owns all state (`vocalists`, `songs`, `view`). Handles all CRUD operations and renders the correct page based on `currentView`. |
| `VocalistList` | Page 1 — displays the full vocalist roster with an inline "Add Vocalist" form. |
| `VocalistCard` | A single row in the vocalist list with an amber mic avatar, song count, hover-reveal trash, and inline delete confirmation. |
| `SongList` | Page 2 — shows songs for the selected vocalist. Includes an inline-editable vocalist name header and an inline "Add Song" form. |
| `SongCard` | A single row in the song list showing title and metadata, with hover-reveal trash and inline delete confirmation. |
| `SongDetail` | Page 3 — the full tab sheet. Renders all metadata fields, the chord chip list, the section list, and performance notes. |
| `SectionEditor` | Renders one song section with its label, chord progression, and lyrics — all inline-editable — plus move and delete controls. |
| `InlineEdit` | Universal click-to-edit component. Renders either a `<span>` (or any tag passed via the `as` prop) in display mode, or an `<input>` / `<textarea>` in edit mode. Shows a pencil icon on hover. |
| `ChordChip` | A single amber pill showing a chord name with an × remove button. |

---

## Tech Stack

| Technology | Role |
|---|---|
| **React 18** | UI framework — hooks only (`useState`, `useEffect`, `useCallback`) |
| **Tailwind CSS** | All styling — utility-class-only, no custom CSS |
| **lucide-react** | Icon set (Guitar, Mic2, ArrowLeft, Plus, Trash2, Check, X, ChevronUp, ChevronDown, Edit2, BookOpen, Music) |
| **No routing library** | Navigation handled with a `currentView` state object |
| **No backend / storage** | All data lives in React state; resets on page refresh |

---

## Getting Started

### Option A — Claude Artifact (recommended for quick demo)

1. Open a Claude conversation.
2. Paste the entire contents of `App.jsx` into a React artifact.
3. The app runs immediately with seed data.

### Option B — Vite + React + Tailwind project

```bash
# 1. Scaffold a new Vite React project
npm create vite@latest music-notebook -- --template react
cd music-notebook

# 2. Install dependencies
npm install
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# 3. Install lucide-react
npm install lucide-react

# 4. Configure Tailwind
#    Add "./src/**/*.{js,jsx}" to the content array in tailwind.config.js

# 5. Replace src/App.jsx with the App.jsx from this folder

# 6. Add Tailwind directives to src/index.css:
#    @tailwind base;
#    @tailwind components;
#    @tailwind utilities;

# 7. Run the dev server
npm run dev
```

### Option C — StackBlitz

1. Go to [stackblitz.com/fork/react](https://stackblitz.com/fork/react)
2. Replace the contents of `src/App.js` with `App.jsx`.
3. Install `lucide-react` from the StackBlitz package manager.
4. Add a Tailwind CDN script to `index.html`.

---

## Project Structure

```
MusicNotebook/
├── App.jsx       ← The entire application (single file, ~1 080 lines)
└── README.md     ← This file
```

Everything is intentionally self-contained in one file for portability and simplicity.

---

## Design Decisions

- **Single-file architecture** — The entire app ships as one JSX file with no build-time configuration required, making it trivially portable to Claude artifacts, StackBlitz, or any React playground.
- **Inline editing over forms/modals** — Every value is edited in place. This keeps the UI uncluttered and feels like editing a real notebook.
- **No `localStorage`** — Omitted intentionally to keep the app stateless and environment-agnostic. Adding persistence would require wrapping the `useState` calls with a custom `useLocalStorage` hook or syncing to a backend.
- **`useCallback` on all handlers** — Prevents unnecessary re-renders of child components that receive callbacks as props.
- **`genId()` utility** — Combines `Date.now()` with a short random suffix to avoid ID collisions without needing a UUID library.
- **Amber accent palette** — Chosen to evoke warmth and creativity against the cool slate dark background. Interactive elements (buttons, borders, underlines) use `amber-400` / `amber-500` consistently.
- **Inline delete confirmation** — All destructive actions require a `"Yes / No"` step rendered directly on the triggering element. No `alert()`, `confirm()`, or modal overlays are used anywhere in the app.

---

## Keyboard Shortcuts

| Key | Context | Action |
|---|---|---|
| `Enter` | Any inline edit field (single-line) | Save the current edit |
| `Escape` | Any inline edit field | Cancel and revert |
| `Enter` | Add Vocalist / Add Song input | Confirm and save |
| `Escape` | Add Vocalist / Add Song input | Cancel and close the input |
| `Enter` | Add Chord input | Append chord chip |
| `Escape` | Add Chord input | Cancel and close the input |

---

*Built with React + Tailwind CSS + lucide-react. No backend required.*
