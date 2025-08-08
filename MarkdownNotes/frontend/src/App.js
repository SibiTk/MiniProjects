import React, { useState, useEffect } from "react";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import { SketchPicker } from "react-color";
import "./App.css";

const API = "http://localhost:8082/api";

export default function App() {
  const [notes, setNotes] = useState([]);
  const [folders, setFolders] = useState([]);
  const [editor, setEditor] = useState({ mode: "view", note: {} });

  useEffect(() => {
    fetchNotes();
    fetchFolders();
  }, []);

  const fetchNotes = () =>
    axios
      .get(`${API}/notes`)
      .then((r) => setNotes(r.data))
      .catch(() => alert("Failed to load notes."));

  const fetchFolders = () =>
    axios
      .get(`${API}/folders`)
      .then((r) => setFolders(r.data))
      .catch(() => alert("Failed to load folders."));

  const openEditor = (note = {}) =>
    setEditor({ mode: note.id ? "edit" : "new", note });

  const saveNote = () => {
    const fn = editor.mode === "new" ? axios.post : axios.put;
    const url =
      editor.mode === "new"
        ? `${API}/notes`
        : `${API}/notes/${editor.note.id}`;
    fn(url, editor.note)
      .then(() => {
        fetchNotes();
        setEditor({ mode: "view", note: {} });
      })
      .catch(() => alert("Failed to save note."));
  };

  return (
    <div className="container">
      <header>
        <h1>📝 My Notes</h1>
        <button onClick={() => openEditor()}>+ New Note</button>
      </header>

      <aside>
        {folders.map((f) => (
          <div key={f.id} className="folder" style={{ backgroundColor: f.color }}>
            {f.name}
          </div>
        ))}
      </aside>

      <main>
        {!editor.note.id &&
          editor.mode === "view" &&
          notes.map((n) => (
            <div key={n.id} className="note-card" onClick={() => openEditor(n)}>
              <h3>{n.title}</h3>
              <ReactMarkdown>{(n.content ?? "").slice(0, 100) + "..."}</ReactMarkdown>
            </div>
          ))}

        {editor.mode !== "view" && (
          <div className="editor">
            <input
              placeholder="Title"
              value={editor.note.title || ""}
              onChange={(e) =>
                setEditor({
                  ...editor,
                  note: { ...editor.note, title: e.target.value },
                })
              }
            />
            <textarea
              placeholder="Content (Markdown)"
              rows={10}
              value={editor.note.content || ""}
              onChange={(e) =>
                setEditor({
                  ...editor,
                  note: { ...editor.note, content: e.target.value },
                })
              }
            />
            <SketchPicker
              color={editor.note.color || "#6366f1"}
              onChange={(c) =>
                setEditor({
                  ...editor,
                  note: { ...editor.note, color: c.hex },
                })
              }
            />
            <div style={{ marginTop: "10px" }}>
              <button onClick={saveNote}>
                {editor.mode === "new" ? "Create" : "Update"}
              </button>
              <button onClick={() => setEditor({ mode: "view", note: {} })}>
                Cancel
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
