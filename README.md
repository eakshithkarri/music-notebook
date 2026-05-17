# 🌹 My Music Notebook (Obsidian Bloom Edition)

A beautifully styled, cloud-persisted single-page React application for musicians to organize their vocalists, songs, chord sheets, structures, and live performance notes. It features a stunning **Gothic "Obsidian Bloom"** aesthetic, secure **user authentication**, and **real-time cloud database synchronization** via **Supabase**.

---

## ✦ Table of Contents
- [Overview](#overview)
- [Design Aesthetics](#design-aesthetics)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Backend & Data Model (Supabase)](#backend--data-model-supabase)
- [Getting Started & Local Run](#getting-started--local-run)
- [Hosting on Vercel](#hosting-on-vercel)
- [Project Structure](#project-structure)

---

## ✦ Overview
**My Music Notebook** has evolved from a stateless mock into a secure, multi-user cloud platform. 

Users can sign up and create their own personal artist rosters. All vocalists, song titles, custom chord structures, lyrics, and performance notes are securely stored in the cloud, completely private to each user, and synchronised in real time. 

---

## ✦ Design Aesthetics ("Obsidian Bloom")
The visual style is custom-crafted to deliver a premium, premium dark-romantic aesthetic:
- 🖤 **Obsidian Void Backgrounds (`bg-void`):** A deep, velvety black canvas with a subtle gothic feel.
- 🌹 **Crimson & Moss-Green Accents:** Striking rose-red highlights (`text-crimson-light` / `bg-crimson`) paired with mossy/vine tones for subtle, organic borders.
- ⚰️ **Gothic Serif Typography:** Custom serif headers that feel elegant, premium, and alive.
- ✨ **Micro-Animations:** Fluid floating emojis, subtle hover expansions, and high-quality slide transitions for click-to-edit fields.

---

## ✦ Features

| Feature | Description |
|---|---|
| 🔐 **Secure Authentication** | Built-in **Sign In** and **Sign Up** using Supabase Auth (Email/Password). |
| 👤 **Per-User Isolation** | Row Level Security (RLS) ensures each registered user only sees their own vocalists and songs. |
| ☁️ **Cloud Data Persistence** | Every change is saved directly to your cloud PostgreSQL database in real-time. No page refresh ever wipes your data. |
| 🎤 **Vocalist & Song Manager** | Organize vocalists and associate custom song catalogs with inline adding, editing, and deletion. |
| 🎼 **Mono Chord Progression & Lyrics** | Fully editable song sheets built out of reorderable structure sections (Intro, Chorus, Verse) featuring chord chips and monospaced tabs. |
| 📝 **Performance Notes** | Store dynamics, capo positions, staging guides, and reminders. |
| 🖱️ **Zero-Modal Click-to-Edit** | Hover to reveal gold pencil indicators and edit text directly on the page. Confirm or delete inline without popups. |

---

## ✦ Tech Stack

- **Frontend:** React 18 (Hooks-driven with `useState`, `useEffect`, `useCallback`)
- **Styling:** CSS3 & Tailwind CSS (Obsidian Bloom variables)
- **Icons:** `lucide-react`
- **Database & Backend-as-a-Service:** **Supabase** (PostgreSQL Database + Auth API)
- **Deployment:** Optimized for **Vercel**

---

## ✦ Backend & Data Model (Supabase)

The Postgres schema consists of two secure tables linked to the Supabase auth schema:

### 1. `vocalists`
```sql
create table vocalists (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  created_at timestamptz default now()
);
```

### 2. `songs`
```sql
create table songs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  vocalist_id uuid references vocalists(id) on delete cascade not null,
  title text not null,
  key text default 'C Major',
  time_signature text default '4/4',
  bpm integer default 120,
  capo integer default 0,
  chords_used text[] default '{}',
  performance_notes text default '',
  sections jsonb default '[]',
  created_at timestamptz default now()
);
```

---

## ✦ Getting Started & Local Run

### Prerequisites
Make sure you have Node.js installed on your system.

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Database
Ensure you run the SQL schema script (found in the repository or setup guides) inside the **Supabase SQL Editor** to create the `vocalists` and `songs` tables.

### 3. Start Local Server
The Vite dev server runs automatically on port `5173`:
```bash
npm run dev
```
Open **`http://localhost:5173`** in your browser to sign up and start editing!

---

## ✦ Hosting on Vercel

This app is optimized for zero-configuration deployments on **Vercel**:

1. Push your repository to **GitHub**.
2. Connect your GitHub repository to your **Vercel Dashboard**.
3. Vercel automatically detects the Vite config and deploys the app to the cloud instantly.
4. **Any new commit pushed to `main` triggers a live, automatic deployment!**

---

## ✦ Project Structure
```
MusicNotebook/
├── dist/                ← Production build output
├── src/
│   ├── App.jsx          ← Main Application logic & view routers
│   ├── AuthPage.jsx     ← Gothic Auth Screen (Sign In / Sign Up)
│   ├── supabaseClient.js← Supabase initialization Client
│   ├── index.css        ← Main stylesheets and Gothic variables
│   └── main.jsx         ← App mount point
├── package.json
└── README.md            ← This file
```

*Crafted with 🖤 for musicians who appreciate dark aesthetics and cloud-grade dependability.*
