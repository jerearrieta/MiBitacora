'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getIndex, saveIndex, deleteNote } from '../lib/notes';
import { confirmDelete } from '../lib/swalConfirm';

export default function HomePage() {
  const router = useRouter();
  const [notes, setNotes] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [search, setSearch] = useState('');
  const [materiaFilter, setMateriaFilter] = useState('');

  useEffect(() => {
    setNotes(getIndex());
    setLoaded(true);
  }, []);

  async function handleDelete(id, e) {
    e.stopPropagation();
    const confirmed = await confirmDelete('Se eliminará esta nota completa de la materia.');
    if (!confirmed) return;
    const updated = notes.filter((n) => n.id !== id);
    setNotes(updated);
    saveIndex(updated);
    deleteNote(id);
  }

  if (!loaded) {
    return <div className="topbar"><h1 className="brand">Mi <span>Pizarra</span></h1></div>;
  }

  const materias = [...new Set(notes.map((n) => n.materia).filter(Boolean))].sort();
  let filtered = notes.slice().sort((a, b) => b.updatedAt - a.updatedAt);
  if (search.trim()) {
    const q = search.trim().toLowerCase();
    filtered = filtered.filter((n) => (n.title || '').toLowerCase().includes(q));
  }
  if (materiaFilter) filtered = filtered.filter((n) => n.materia === materiaFilter);

  return (
    <div>
      <div className="topbar">
        <h1 className="brand">Mi <span>Bitacora</span></h1>
      </div>
      <div className="list-wrap">
        <div className="controls">
          <input
            className="search-input"
            type="text"
            placeholder="Buscar por título..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select value={materiaFilter} onChange={(e) => setMateriaFilter(e.target.value)}>
            <option value="">Todas las materias</option>
            {materias.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
          <button className="new-btn" onClick={() => router.push('/note/new')}>
            + Nueva nota
          </button>
        </div>

        <div className="grid">
          {notes.length === 0 ? (
            <div className="empty">
              <div className="big">🧷</div>
              <p>Todavía no tenés notas.<br />Creá una y pegá lo que quieras: texto, imágenes, lo que sea.</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty">
              <div className="big">🔍</div>
              <p>No hay notas que coincidan con la búsqueda.</p>
            </div>
          ) : (
            filtered.map((n) => (
              <div key={n.id} className="note-card" onClick={() => router.push(`/note/${n.id}`)}>
                <div className="note-tab">{n.materia || 'Sin materia'}</div>
                <div className="del-x" onClick={(e) => handleDelete(n.id, e)} title="Eliminar">✕</div>
                <div className="note-title">{n.title || 'Sin título'}</div>
                <div className="note-preview">{n.preview}</div>
                <div className="note-foot">
                  <span>{new Date(n.updatedAt).toLocaleDateString('es-AR')}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
