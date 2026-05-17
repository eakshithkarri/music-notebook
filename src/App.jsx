
import React, { useState, useEffect, useCallback } from "react";
import { supabase } from "./supabaseClient";
import AuthPage from "./AuthPage";
import {
  Music,
  Mic2,
  ArrowLeft,
  Plus,
  Trash2,
  Check,
  X,
  ChevronUp,
  ChevronDown,
  Edit2,
  BookOpen,
  Guitar,
} from "lucide-react";

// ─────────────────────────────────────────────
// Utility helpers
// ─────────────────────────────────────────────

const genId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

// Map Supabase snake_case rows → React camelCase objects
const mapVocalist = (v) => ({ id: v.id, name: v.name });
const mapSong = (s) => ({
  id: s.id,
  vocalistId: s.vocalist_id,
  title: s.title,
  key: s.key,
  timeSignature: s.time_signature,
  bpm: s.bpm,
  capo: s.capo,
  chordsUsed: s.chords_used || [],
  performanceNotes: s.performance_notes || "",
  sections: s.sections || [],
});

// Loading screen
const LoadingScreen = () => (
  <div className="min-h-screen bg-void flex items-center justify-center">
    <div className="text-center">
      <div className="text-5xl mb-4 animate-float">🌹</div>
      <p className="text-mist font-serif tracking-widest text-sm uppercase">Loading your notebook…</p>
    </div>
  </div>
);



// ─────────────────────────────────────────────
// InlineEdit
// A small reusable component for click-to-edit text fields.
// Shows a pencil hint on hover, an underline when active.
// Props: value, onSave, className, inputClassName, as (element type for display)
// ─────────────────────────────────────────────

const InlineEdit = ({
  value,
  onSave,
  className = "",
  inputClassName = "",
  as: Tag = "span",
  multiline = false,
  placeholder = "Click to edit…",
  inputType = "text",
}) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  const commit = useCallback(() => {
    if (draft.trim() !== "") onSave(draft.trim());
    setEditing(false);
  }, [draft, onSave]);

  const cancel = useCallback(() => {
    setDraft(value);
    setEditing(false);
  }, [value]);

  const handleKeyDown = (e) => {
    if (!multiline && e.key === "Enter") {
      e.preventDefault();
      commit();
    }
    if (e.key === "Escape") cancel();
  };

  if (editing) {
    const sharedClass = `bg-transparent text-ghost border-b border-crimson outline-none w-full ${inputClassName}`;
    return multiline ? (
      <textarea
        autoFocus
        className={`${sharedClass} resize-y min-h-[80px]`}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={handleKeyDown}
      />
    ) : (
      <input
        autoFocus
        type={inputType}
        className={sharedClass}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={handleKeyDown}
      />
    );
  }

  return (
    <Tag
      className={`group relative cursor-pointer hover:opacity-80 transition-opacity ${className}`}
      onClick={() => setEditing(true)}
      title="Click to edit"
    >
      {value || <span className="text-mist italic">{placeholder}</span>}
      <Edit2 className="inline-block ml-1.5 mb-0.5 w-3.5 h-3.5 text-gold opacity-0 group-hover:opacity-100 transition-opacity" />
    </Tag>
  );
};

// ─────────────────────────────────────────────
// ChordChip
// Renders a single chord as a removable pill/tag.
// ─────────────────────────────────────────────

const ChordChip = ({ label, onRemove }) => (
  <span className="inline-flex items-center gap-1 bg-crimson/20 text-petal border border-crimson/30 rounded-full px-3 py-0.5 text-sm font-mono">
    {label}
    <button
      onClick={onRemove}
      className="ml-0.5 text-gold hover:text-petal transition-colors"
      title={`Remove ${label}`}
    >
      <X className="w-3 h-3" />
    </button>
  </span>
);

// ─────────────────────────────────────────────
// SectionEditor
// Renders a single song section with all its fields inline-editable,
// plus reorder (↑/↓) and delete controls.
// ─────────────────────────────────────────────

const SectionEditor = ({
  section,
  index,
  total,
  onUpdate,
  onDelete,
  onMoveUp,
  onMoveDown,
}) => {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const update = useCallback(
    (field) => (val) => onUpdate({ ...section, [field]: val }),
    [section, onUpdate]
  );

  return (
    <div className="bg-surface/80 thorn-section border border-vine/60 border-l-crimson rounded-xl p-4 space-y-3">
      {/* Section Header Row */}
      <div className="flex items-center justify-between gap-2">
        <InlineEdit
          value={section.label}
          onSave={update("label")}
          className="text-gold font-semibold text-base"
          inputClassName="text-gold font-semibold"
        />
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={onMoveUp}
            disabled={index === 0}
            className="p-1.5 rounded hover:bg-surface-3 text-mist hover:text-ghost disabled:opacity-30 transition"
            title="Move up"
          >
            <ChevronUp className="w-4 h-4" />
          </button>
          <button
            onClick={onMoveDown}
            disabled={index === total - 1}
            className="p-1.5 rounded hover:bg-surface-3 text-mist hover:text-ghost disabled:opacity-30 transition"
            title="Move down"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
          {confirmDelete ? (
            <span className="flex items-center gap-1 text-sm">
              <span className="text-petal">Delete?</span>
              <button
                onClick={() => { onDelete(); setConfirmDelete(false); }}
                className="px-2 py-0.5 rounded bg-crimson-light hover:bg-crimson text-ghost text-xs transition"
              >
                Yes
              </button>
              <button
                onClick={() => setConfirmDelete(false)}
                className="px-2 py-0.5 rounded bg-surface-3 hover:bg-surface-3 text-ghost text-xs transition"
              >
                No
              </button>
            </span>
          ) : (
            <button
              onClick={() => setConfirmDelete(true)}
              className="p-1.5 rounded hover:bg-crimson-dark/40 text-mist hover:text-petal transition"
              title="Delete section"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Chords */}
      <div>
        <p className="text-xs text-mist uppercase tracking-widest mb-1">Chord Progression</p>
        <InlineEdit
          value={section.chords}
          onSave={update("chords")}
          className="font-mono text-sm text-ghost/90"
          inputClassName="font-mono text-sm"
          placeholder="e.g. G - Em - C - D"
        />
      </div>

      {/* Lyrics */}
      <div>
        <p className="text-xs text-mist uppercase tracking-widest mb-1">Lyrics</p>
        <InlineEdit
          value={section.lyrics}
          onSave={update("lyrics")}
          className="text-ghost/80 text-sm whitespace-pre-wrap leading-relaxed"
          inputClassName="text-sm leading-relaxed"
          multiline
          placeholder="Enter lyrics…"
        />
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────
// SongDetail (Page 3)
// Full song tab sheet with all metadata + section editor.
// ─────────────────────────────────────────────

const SongDetail = ({ song, vocalist, onUpdate, onBack }) => {
  const [newChord, setNewChord] = useState("");
  const [addingChord, setAddingChord] = useState(false);

  const update = useCallback(
    (field) => (val) =>
      onUpdate({ ...song, [field]: field === "bpm" || field === "capo" ? Number(val) : val }),
    [song, onUpdate]
  );

  const addChord = useCallback(() => {
    const c = newChord.trim();
    if (c && !song.chordsUsed.includes(c)) {
      onUpdate({ ...song, chordsUsed: [...song.chordsUsed, c] });
    }
    setNewChord("");
    setAddingChord(false);
  }, [newChord, song, onUpdate]);

  const removeChord = useCallback(
    (chord) =>
      onUpdate({ ...song, chordsUsed: song.chordsUsed.filter((c) => c !== chord) }),
    [song, onUpdate]
  );

  const updateSection = useCallback(
    (updated) =>
      onUpdate({
        ...song,
        sections: song.sections.map((s) => (s.id === updated.id ? updated : s)),
      }),
    [song, onUpdate]
  );

  const deleteSection = useCallback(
    (id) =>
      onUpdate({ ...song, sections: song.sections.filter((s) => s.id !== id) }),
    [song, onUpdate]
  );

  const moveSection = useCallback(
    (index, dir) => {
      const arr = [...song.sections];
      const target = index + dir;
      if (target < 0 || target >= arr.length) return;
      [arr[index], arr[target]] = [arr[target], arr[index]];
      onUpdate({ ...song, sections: arr });
    },
    [song, onUpdate]
  );

  const addSection = useCallback(() => {
    onUpdate({
      ...song,
      sections: [
        ...song.sections,
        { id: genId(), label: "New Section", chords: "", lyrics: "" },
      ],
    });
  }, [song, onUpdate]);

  return (
    <div className="min-h-screen bg-void text-ghost rose-vein-bg">
      {/* Top Bar */}
      <div className="sticky top-0 z-10 bg-void/95 backdrop-blur border-b border-vine/50 px-4 py-3 flex items-center gap-3">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-gold hover:text-gold/80 transition font-serif tracking-wider"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="text-sm">{vocalist.name}</span>
        </button>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* Song Title */}
        <div>
          <InlineEdit
            as="h1"
            value={song.title}
            onSave={update("title")}
            className="text-4xl font-serif font-bold text-ghost leading-tight"
            inputClassName="text-3xl font-bold"
          />
          <p className="text-mist text-sm mt-1">
            Vocalist: <span className="text-ghost/80">{vocalist.name}</span>
          </p>
        </div>

        {/* Metadata Grid */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Key", field: "key", value: song.key },
            { label: "Time Sig", field: "timeSignature", value: song.timeSignature },
            { label: "BPM", field: "bpm", value: String(song.bpm), inputType: "number" },
            { label: "Capo", field: "capo", value: String(song.capo), inputType: "number" },
          ].map(({ label, field, value, inputType }) => (
            <div
              key={field}
              className="bg-surface rounded-lg p-3 border border-vine/60 gothic-card"
            >
              <p className="text-xs text-mist uppercase tracking-widest mb-1">{label}</p>
              <InlineEdit
                value={value}
                onSave={update(field)}
                className="font-semibold text-ghost"
                inputType={inputType}
                placeholder={`Set ${label}`}
              />
            </div>
          ))}
        </div>

        {/* Chords Used */}
        <div className="bg-surface rounded-xl border border-vine/60 p-4">
          <p className="text-xs text-mist uppercase tracking-widest mb-3 flex items-center gap-1">
            <Music className="w-3.5 h-3.5" /> Chords Used
          </p>
          <div className="flex flex-wrap gap-2 mb-3">
            {song.chordsUsed.length === 0 && (
              <span className="text-mist italic text-sm">No chords added yet</span>
            )}
            {song.chordsUsed.map((c) => (
              <ChordChip key={c} label={c} onRemove={() => removeChord(c)} />
            ))}
          </div>
          {addingChord ? (
            <div className="flex items-center gap-2">
              <input
                autoFocus
                className="bg-surface-3 border-b-2 border-crimson outline-none px-2 py-1 rounded text-ghost text-sm font-mono w-24"
                placeholder="Chord…"
                value={newChord}
                onChange={(e) => setNewChord(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") addChord();
                  if (e.key === "Escape") { setAddingChord(false); setNewChord(""); }
                }}
              />
              <button onClick={addChord} className="text-vine-bright hover:text-vine-bright transition">
                <Check className="w-4 h-4" />
              </button>
              <button
                onClick={() => { setAddingChord(false); setNewChord(""); }}
                className="text-mist hover:text-petal transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setAddingChord(true)}
              className="flex items-center gap-1 text-gold hover:text-gold/80 text-sm transition"
            >
              <Plus className="w-4 h-4" /> Add Chord
            </button>
          )}
        </div>

        {/* Song Structure */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xl font-serif font-semibold text-ghost">Song Structure</h2>
            <button
              onClick={addSection}
              className="flex items-center gap-1.5 bg-crimson hover:bg-crimson-light text-ghost font-semibold text-sm px-3 py-1.5 rounded-lg transition"
            >
              <Plus className="w-4 h-4" /> Add Section
            </button>
          </div>
          {song.sections.length === 0 && (
            <div className="text-center py-8 text-mist italic">
              No sections yet. Add one to start building your arrangement.
            </div>
          )}
          <div className="space-y-3">
            {song.sections.map((sec, i) => (
              <SectionEditor
                key={sec.id}
                section={sec}
                index={i}
                total={song.sections.length}
                onUpdate={updateSection}
                onDelete={() => deleteSection(sec.id)}
                onMoveUp={() => moveSection(i, -1)}
                onMoveDown={() => moveSection(i, 1)}
              />
            ))}
          </div>
        </div>

        {/* Performance Notes */}
        <div className="bg-surface rounded-xl border border-vine/60 p-4">
          <p className="text-xs text-mist uppercase tracking-widest mb-2 flex items-center gap-1">
            <BookOpen className="w-3.5 h-3.5" /> Performance Notes
          </p>
          <InlineEdit
            value={song.performanceNotes}
            onSave={update("performanceNotes")}
            className="text-ghost/80 text-sm leading-relaxed whitespace-pre-wrap"
            multiline
            placeholder="Add notes about dynamics, key changes, capo quirks…"
          />
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────
// SongCard
// Clickable card in the song list, with inline delete confirmation.
// ─────────────────────────────────────────────

const SongCard = ({ song, onClick, onDelete }) => {
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div
      className="group gothic-card flex items-center justify-between bg-surface hover:bg-surface-2 border border-vine/60 hover:border-crimson/40 rounded-xl px-4 py-3.5 transition cursor-pointer"
      onClick={() => !confirmDelete && onClick()}
    >
      <div className="flex-1 min-w-0">
        <p className="font-serif font-semibold text-ghost truncate">{song.title}</p>
        <p className="text-xs text-mist mt-0.5">
          {song.key} &bull; {song.timeSignature} &bull; {song.bpm} BPM
          {song.capo > 0 && ` • Capo ${song.capo}`}
        </p>
      </div>
      <div
        className="flex items-center gap-1 ml-3 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        {confirmDelete ? (
          <span className="flex items-center gap-1 text-sm">
            <span className="text-petal text-xs">Delete?</span>
            <button
              onClick={() => onDelete()}
              className="px-2 py-0.5 rounded bg-crimson-light hover:bg-crimson text-ghost text-xs transition"
            >
              Yes
            </button>
            <button
              onClick={() => setConfirmDelete(false)}
              className="px-2 py-0.5 rounded bg-surface-3 hover:bg-surface-3 text-ghost text-xs transition"
            >
              No
            </button>
          </span>
        ) : (
          <button
            onClick={() => setConfirmDelete(true)}
            className="p-1.5 rounded hover:bg-crimson-dark/40 text-mist/60 hover:text-petal opacity-0 group-hover:opacity-100 transition"
            title="Delete song"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────
// SongList (Page 2)
// Shows all songs for a given vocalist with inline add + edit vocalist name.
// ─────────────────────────────────────────────

const SongList = ({
  vocalist,
  songs,
  onBack,
  onSelectSong,
  onAddSong,
  onDeleteSong,
  onUpdateVocalist,
}) => {
  const [addingTitle, setAddingTitle] = useState("");
  const [adding, setAdding] = useState(false);

  const confirmAdd = useCallback(() => {
    const t = addingTitle.trim();
    if (t) onAddSong(t);
    setAddingTitle("");
    setAdding(false);
  }, [addingTitle, onAddSong]);

  return (
    <div className="min-h-screen bg-void text-ghost rose-vein-bg">
      {/* Top Bar */}
      <div className="sticky top-0 z-10 bg-void/95 backdrop-blur border-b border-vine/50 px-4 py-3 flex items-center gap-3">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-gold hover:text-gold/80 transition font-serif tracking-wider"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="text-sm">Roster</span>
        </button>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Vocalist Name (inline-editable) */}
        <div className="mb-1">
          <InlineEdit
            as="h1"
            value={vocalist.name}
            onSave={(name) => onUpdateVocalist({ ...vocalist, name })}
            className="text-3xl font-serif font-bold text-ghost"
            inputClassName="text-2xl font-bold"
          />
        </div>
        <p className="text-mist text-sm mb-6">
          {songs.length} {songs.length === 1 ? "song" : "songs"}
        </p>

        {/* Song List */}
        {songs.length === 0 && !adding && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="text-5xl mb-4">🎵</div>
            <p className="text-mist font-medium mb-1">No songs yet</p>
            <p className="text-mist/60 text-sm mb-5">
              Add your first song below to start building this vocalist's setlist.
            </p>
          </div>
        )}

        <div className="space-y-2 mb-4">
          {songs.map((song) => (
            <SongCard
              key={song.id}
              song={song}
              onClick={() => onSelectSong(song)}
              onDelete={() => onDeleteSong(song.id)}
            />
          ))}
        </div>

        {/* Add Song */}
        {adding ? (
          <div className="flex items-center gap-2 mt-2">
            <input
              autoFocus
              className="flex-1 bg-surface border-b-2 border-crimson outline-none px-3 py-2 rounded text-ghost placeholder-mist"
              placeholder="Song title…"
              value={addingTitle}
              onChange={(e) => setAddingTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") confirmAdd();
                if (e.key === "Escape") { setAdding(false); setAddingTitle(""); }
              }}
            />
            <button
              onClick={confirmAdd}
              className="p-2 rounded-lg bg-crimson hover:bg-crimson-light text-ghost transition"
            >
              <Check className="w-5 h-5" />
            </button>
            <button
              onClick={() => { setAdding(false); setAddingTitle(""); }}
              className="p-2 rounded-lg bg-surface-3 hover:bg-surface-3 text-ghost transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setAdding(true)}
            className="w-full flex items-center justify-center gap-2 border border-dashed border-crimson/40 hover:border-crimson text-gold hover:text-gold/80 rounded-xl py-3 transition font-serif tracking-wider"
          >
            <Plus className="w-5 h-5" />
            Add Song
          </button>
        )}
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────
// VocalistCard
// Single vocalist entry in the roster with inline delete confirmation.
// ─────────────────────────────────────────────

const VocalistCard = ({ vocalist, songCount, onClick, onDelete }) => {
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div
      className="group gothic-card flex items-center justify-between bg-surface hover:bg-surface-2 border border-vine/60 hover:border-crimson/40 rounded-xl px-4 py-4 cursor-pointer transition"
      onClick={() => !confirmDelete && onClick()}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-full bg-crimson/20 border border-crimson/30 flex items-center justify-center shrink-0">
          <Mic2 className="w-5 h-5 text-crimson-light" />
        </div>
        <div className="min-w-0">
          <p className="font-serif font-semibold text-ghost truncate">{vocalist.name}</p>
          <p className="text-xs text-mist mt-0.5">
            {songCount} {songCount === 1 ? "song" : "songs"}
          </p>
        </div>
      </div>
      <div
        className="flex items-center gap-1 ml-3 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        {confirmDelete ? (
          <span className="flex items-center gap-1 text-sm">
            <span className="text-petal text-xs">Delete all?</span>
            <button
              onClick={() => onDelete()}
              className="px-2 py-0.5 rounded bg-crimson-light hover:bg-crimson text-ghost text-xs transition"
            >
              Yes
            </button>
            <button
              onClick={() => setConfirmDelete(false)}
              className="px-2 py-0.5 rounded bg-surface-3 hover:bg-surface-3 text-ghost text-xs transition"
            >
              No
            </button>
          </span>
        ) : (
          <button
            onClick={() => setConfirmDelete(true)}
            className="p-1.5 rounded hover:bg-crimson-dark/40 text-mist/60 hover:text-petal opacity-0 group-hover:opacity-100 transition"
            title="Delete vocalist"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────
// VocalistList (Page 1)
// The home page — roster of all vocalists.
// ─────────────────────────────────────────────

const VocalistList = ({ vocalists, songs, onSelectVocalist, onAddVocalist, onDeleteVocalist, onLogout }) => {
  const [addingName, setAddingName] = useState("");
  const [adding, setAdding] = useState(false);

  const confirmAdd = useCallback(() => {
    const n = addingName.trim();
    if (n) onAddVocalist(n);
    setAddingName("");
    setAdding(false);
  }, [addingName, onAddVocalist]);

  return (
    <div className="min-h-screen bg-void text-ghost rose-vein-bg">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-void/95 backdrop-blur border-b border-vine/50 px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Guitar className="w-6 h-6 text-crimson-light" />
            <h1 className="text-2xl font-serif font-bold text-ghost tracking-widest uppercase">✦ My Music Notebook ✦</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs text-mist font-mono tracking-widest">{vocalists.length} vocalist{vocalists.length !== 1 ? "s" : ""}</span>
            <button
              onClick={onLogout}
              className="text-xs text-mist hover:text-petal border border-vine/40 hover:border-crimson/40 rounded-lg px-3 py-1.5 transition font-mono tracking-wider"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-6">
        <p className="text-mist text-sm mb-5">
          Your personal tab &amp; performance notebook.
        </p>
        <div className="vine-divider my-4" />

        {vocalists.length === 0 && !adding && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="text-6xl mb-5 animate-float">🌹</div>
            <p className="text-ghost/80 font-serif font-semibold text-xl mb-1">No vocalists yet</p>
            <p className="text-mist text-sm mb-6">
              Add your first vocalist to begin the descent.
            </p>
          </div>
        )}

        <div className="space-y-2 mb-4">
          {vocalists.map((v) => (
            <VocalistCard
              key={v.id}
              vocalist={v}
              songCount={songs.filter((s) => s.vocalistId === v.id).length}
              onClick={() => onSelectVocalist(v)}
              onDelete={() => onDeleteVocalist(v.id)}
            />
          ))}
        </div>

        {/* Add Vocalist */}
        {adding ? (
          <div className="flex items-center gap-2 mt-2">
            <input
              autoFocus
              className="flex-1 bg-transparent border-b border-crimson outline-none px-3 py-2 text-ghost placeholder-mist font-serif"
              placeholder="Vocalist name…"
              value={addingName}
              onChange={(e) => setAddingName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") confirmAdd();
                if (e.key === "Escape") { setAdding(false); setAddingName(""); }
              }}
            />
            <button
              onClick={confirmAdd}
              className="p-2 rounded-lg bg-crimson hover:bg-crimson-light text-ghost transition"
            >
              <Check className="w-5 h-5" />
            </button>
            <button
              onClick={() => { setAdding(false); setAddingName(""); }}
              className="p-2 rounded-lg bg-surface-2 hover:bg-surface-3 text-ghost transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setAdding(true)}
            className="w-full flex items-center justify-center gap-2 border border-dashed border-crimson/40 hover:border-crimson text-gold hover:text-gold/80 rounded-xl py-4 transition font-serif tracking-wider"
          >
            <Plus className="w-5 h-5" />
            Add Vocalist
          </button>
        )}
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────
// App — Root: handles auth then renders MainApp
// ─────────────────────────────────────────────

export default function App() {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
    return () => subscription.unsubscribe();
  }, []);

  if (authLoading) return <LoadingScreen />;
  if (!session) return <AuthPage />;
  return <MainApp session={session} />;
}

// ─────────────────────────────────────────────
// MainApp — owns all data state + Supabase sync
// ─────────────────────────────────────────────

function MainApp({ session }) {
  const [vocalists, setVocalists] = useState([]);
  const [songs, setSongs] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [view, setView] = useState({ page: "vocalists", vocalistId: null, songId: null });

  // ── Load data from Supabase on mount ──
  useEffect(() => {
    const load = async () => {
      const [{ data: v }, { data: s }] = await Promise.all([
        supabase.from("vocalists").select("*").order("created_at", { ascending: true }),
        supabase.from("songs").select("*").order("created_at", { ascending: true }),
      ]);
      setVocalists((v || []).map(mapVocalist));
      setSongs((s || []).map(mapSong));
      setDataLoading(false);
    };
    load();
  }, [session.user.id]);

  // ── Navigation ──
  const goToVocalists = useCallback(() => setView({ page: "vocalists", vocalistId: null, songId: null }), []);
  const goToSongs = useCallback((vocalistId) => setView({ page: "songs", vocalistId, songId: null }), []);
  const goToSong = useCallback((vocalistId, songId) => setView({ page: "song-detail", vocalistId, songId }), []);

  // ── Logout ──
  const handleLogout = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  // ── Vocalist CRUD ──
  const addVocalist = useCallback(async (name) => {
    const { data } = await supabase
      .from("vocalists")
      .insert({ name, user_id: session.user.id })
      .select().single();
    if (data) setVocalists((prev) => [...prev, mapVocalist(data)]);
  }, [session.user.id]);

  const deleteVocalist = useCallback(async (id) => {
    await supabase.from("vocalists").delete().eq("id", id);
    setVocalists((prev) => prev.filter((v) => v.id !== id));
    setSongs((prev) => prev.filter((s) => s.vocalistId !== id));
  }, []);

  const updateVocalist = useCallback(async (updated) => {
    await supabase.from("vocalists").update({ name: updated.name }).eq("id", updated.id);
    setVocalists((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
  }, []);

  // ── Song CRUD ──
  const addSong = useCallback(async (vocalistId, title) => {
    const { data } = await supabase
      .from("songs")
      .insert({
        user_id: session.user.id,
        vocalist_id: vocalistId,
        title,
        key: "C Major",
        time_signature: "4/4",
        bpm: 120,
        capo: 0,
        chords_used: [],
        performance_notes: "",
        sections: [],
      })
      .select().single();
    if (data) setSongs((prev) => [...prev, mapSong(data)]);
  }, [session.user.id]);

  const deleteSong = useCallback(async (id) => {
    await supabase.from("songs").delete().eq("id", id);
    setSongs((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const updateSong = useCallback(async (updated) => {
    // Optimistic local update
    setSongs((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    // Sync to Supabase
    await supabase.from("songs").update({
      title: updated.title,
      key: updated.key,
      time_signature: updated.timeSignature,
      bpm: updated.bpm,
      capo: updated.capo,
      chords_used: updated.chordsUsed,
      performance_notes: updated.performanceNotes,
      sections: updated.sections,
      vocalist_id: updated.vocalistId,
    }).eq("id", updated.id);
  }, []);

  // ── Derived data ──
  const currentVocalist = vocalists.find((v) => v.id === view.vocalistId);
  const currentSong = songs.find((s) => s.id === view.songId);
  const vocalistSongs = songs.filter((s) => s.vocalistId === view.vocalistId);

  if (dataLoading) return <LoadingScreen />;

  // ── Render ──
  if (view.page === "song-detail" && currentSong && currentVocalist) {
    return (
      <SongDetail
        song={currentSong}
        vocalist={currentVocalist}
        onUpdate={updateSong}
        onBack={() => goToSongs(view.vocalistId)}
      />
    );
  }

  if (view.page === "songs" && currentVocalist) {
    return (
      <SongList
        vocalist={currentVocalist}
        songs={vocalistSongs}
        onBack={goToVocalists}
        onSelectSong={(s) => goToSong(view.vocalistId, s.id)}
        onAddSong={(title) => addSong(view.vocalistId, title)}
        onDeleteSong={deleteSong}
        onUpdateVocalist={updateVocalist}
      />
    );
  }

  return (
    <VocalistList
      vocalists={vocalists}
      songs={songs}
      onSelectVocalist={(v) => goToSongs(v.id)}
      onAddVocalist={addVocalist}
      onDeleteVocalist={deleteVocalist}
      onLogout={handleLogout}
    />
  );
}
