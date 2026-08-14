'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Swal from 'sweetalert2';
import { getIndex, saveIndex, getNote, saveNote, deleteNote, uid, buildPreview } from '../../../lib/notes';
import { confirmDelete } from '../../../lib/swalConfirm';
import BoardElement from '../../../components/BoardElement';

export default function NoteEditorPage() {
  const params = useParams();
  const router = useRouter();
  const routeId = params.id === 'new' ? null : params.id;

  const [noteId] = useState(() => routeId || uid());
  const [title, setTitle] = useState('');
  const [materia, setMateria] = useState('');
  const [elements, setElements] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [initialData, setInitialData] = useState(null);

  const boardRef = useRef(null);
  const lastClickPos = useRef({ x: 80, y: 60 });
  const zTopRef = useRef(1);
  const dragRef = useRef(null);
  const resizeRef = useRef(null);

  useEffect(() => {
    if (routeId) {
      const data = getNote(routeId);
      if (data) {
        setTitle(data.title || '');
        setMateria(data.materia || '');
        setElements(data.elements || []);
        setInitialData(data);
      }
    } else {
      setInitialData({ title: '', materia: '', elements: [] });
    }
    setLoaded(true);
  }, [routeId]);

  // Detectar cambios comparando con el estado inicial
  useEffect(() => {
    if (!initialData) return;
    const currentHasChanges =
      title !== initialData.title ||
      materia !== initialData.materia ||
      JSON.stringify(elements) !== JSON.stringify(initialData.elements);
    setHasChanges(currentHasChanges);
  }, [title, materia, elements, initialData]);

  // Proteger contra navegación si hay cambios sin guardar
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (hasChanges) {
        e.preventDefault();
        e.returnValue = '';
        return '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasChanges]);

  function handleBoardMouseDown(e) {
    if (e.target === boardRef.current) {
      const rect = boardRef.current.getBoundingClientRect();
      lastClickPos.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }
  }

  function addTextElement(text = '', pos = null) {
    const p = pos || lastClickPos.current;
    const newEl = { id: uid(), type: 'text', x: p.x, y: p.y, w: 220, h: 100, content: text };
    setElements((prev) => [...prev, newEl]);
  }

  function compressImage(dataUrl, maxW = 900, quality = 0.82) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        let w = img.width, h = img.height;
        if (w > maxW) { h = Math.round(h * (maxW / w)); w = maxW; }
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        resolve({ url: canvas.toDataURL('image/jpeg', quality), w, h });
      };
      img.onerror = () => resolve({ url: dataUrl, w: 220, h: 160 });
      img.src = dataUrl;
    });
  }

  async function addImageElement(rawDataUrl, pos = null) {
    const p = pos || lastClickPos.current;
    const { url, w, h } = await compressImage(rawDataUrl);
    const dispW = Math.min(280, w);
    const dispH = Math.round(dispW * (h / w));
    const newEl = { id: uid(), type: 'image', x: p.x, y: p.y, w: dispW, h: dispH, content: url };
    setElements((prev) => [...prev, newEl]);
  }

  function updateElement(id, patch) {
    setElements((prev) => prev.map((el) => (el.id === id ? { ...el, ...patch } : el)));
  }

  function removeElement(id) {
    setElements((prev) => prev.filter((el) => el.id !== id));
  }

  function bringToFront() {
    zTopRef.current += 1;
    return zTopRef.current;
  }

  // ---- drag ----
  function startDrag(e, el, setDragging) {
    e.preventDefault();
    setDragging(true);
    dragRef.current = { id: el.id, startX: e.clientX, startY: e.clientY, startLeft: el.x, startTop: el.y, setDragging };
    window.addEventListener('mousemove', onDragMove);
    window.addEventListener('mouseup', onDragEnd);
  }
  function onDragMove(e) {
    const d = dragRef.current;
    if (!d) return;
    const dx = e.clientX - d.startX, dy = e.clientY - d.startY;
    updateElement(d.id, { x: Math.max(0, d.startLeft + dx), y: Math.max(0, d.startTop + dy) });
  }
  function onDragEnd() {
    if (dragRef.current) dragRef.current.setDragging(false);
    dragRef.current = null;
    window.removeEventListener('mousemove', onDragMove);
    window.removeEventListener('mouseup', onDragEnd);
  }

  // ---- resize ----
  // mode 'locked' keeps aspect ratio (images), mode 'free' resizes width/height independently (text)
  function startResize(e, el, mode = 'locked') {
    e.preventDefault();
    const ratio = el.h / el.w;
    resizeRef.current = {
      id: el.id,
      mode,
      startX: e.clientX,
      startY: e.clientY,
      startW: el.w,
      startH: el.h,
      ratio,
    };
    window.addEventListener('mousemove', onResizeMove);
    window.addEventListener('mouseup', onResizeEnd);
  }
  function onResizeMove(e) {
    const r = resizeRef.current;
    if (!r) return;
    const dx = e.clientX - r.startX;
    const nw = Math.max(80, r.startW + dx);
    if (r.mode === 'free') {
      const dy = e.clientY - r.startY;
      const nh = Math.max(60, r.startH + dy);
      updateElement(r.id, { w: nw, h: nh });
    } else {
      const nh = Math.round(nw * r.ratio);
      updateElement(r.id, { w: nw, h: nh });
    }
  }
  function onResizeEnd() {
    resizeRef.current = null;
    window.removeEventListener('mousemove', onResizeMove);
    window.removeEventListener('mouseup', onResizeEnd);
  }

  // ---- paste ----
  useEffect(() => {
    function handlePaste(e) {
      const items = (e.clipboardData && e.clipboardData.items) || [];
      let imageFile = null;
      for (const it of items) {
        if (it.type && it.type.startsWith('image/')) { imageFile = it.getAsFile(); break; }
      }
      if (imageFile) {
        e.preventDefault();
        const reader = new FileReader();
        reader.onload = () => addImageElement(reader.result);
        reader.readAsDataURL(imageFile);
        return;
      }
      const active = document.activeElement;
      const isEditingText = active && active.classList && active.classList.contains('text-content');
      if (!isEditingText) {
        const text = e.clipboardData.getData('text/plain');
        if (text && text.trim()) {
          e.preventDefault();
          addTextElement(text, lastClickPos.current);
        }
      }
    }
    document.addEventListener('paste', handlePaste);
    return () => document.removeEventListener('paste', handlePaste);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function persist() {
    const note = { id: noteId, title: title.trim(), materia: materia.trim(), elements, updatedAt: Date.now() };
    saveNote(note);
    const index = getIndex();
    const idx = index.findIndex((n) => n.id === noteId);
    const summary = {
      id: noteId,
      title: note.title || 'Sin título',
      materia: note.materia,
      updatedAt: note.updatedAt,
      preview: buildPreview(elements),
    };
    if (idx > -1) index[idx] = summary; else index.push(summary);
    saveIndex(index);
  }

  function handleSave() {
    persist();
    router.push('/');
  }

  async function handleBack() {
    // Si no hay cambios y es una nota nueva, volver sin guardar
    if (!hasChanges && !routeId) {
      router.push('/');
      return;
    }
    
    // Si hay cambios, mostrar alerta
    if (hasChanges) {
      const result = await Swal.fire({
        title: '¿Tienes cambios sin guardar',
        text: 'Hay notas creadas. Si salís sin guardar, se perderán los cambios.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Guardar y salir',
        cancelButtonText: 'Cancelar',
        reverseButtons: true,
        buttonsStyling: false,
        customClass: {
          popup: 'swal2-popup',
          confirmButton: 'swal2-confirm',
          cancelButton: 'swal2-cancel',
        },
        background: '#f9f4ee',
        color: '#141312',
      });
      
      if (result.isConfirmed) {
        persist();
        router.push('/');
      }
      return;
    }
    
    // Sin cambios en una nota existente, solo volver
    router.push('/');
  }
  async function handleDeleteNote() {
    const confirmed = await confirmDelete('Se eliminará esta nota completa de la materia.');
    if (!confirmed) return;
    const index = getIndex().filter((n) => n.id !== noteId);
    saveIndex(index);
    deleteNote(noteId);
    router.push('/');
  }

  if (!loaded) return null;

  return (
    <div className="editor-shell">
      <div className="editor-toolbar">
        <div className="back-btn" onClick={handleBack} title="Guardar y volver">←</div>
        <input
          className="title-input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Título de la nota"
        />
        <input
          className="materia-input"
          value={materia}
          onChange={(e) => setMateria(e.target.value)}
          placeholder="Materia (opcional)"
        />
        <button className="tool-btn" onClick={() => addTextElement('', lastClickPos.current)}>
          ✎ Agregar texto
        </button>
        {routeId && (
          <button className="tool-btn danger" onClick={handleDeleteNote}>
            🗑 Eliminar nota
          </button>
        )}
        <button className="tool-btn primary" onClick={handleSave}>
          Guardar y cerrar
        </button>
        <div className="hint">
          Pegá texto o imágenes con Ctrl+V en cualquier parte del pizarrón. Arrastrá los elementos para acomodarlos.
        </div>
      </div>

      <div className="board-scroll">
        <div className="board" ref={boardRef} onMouseDown={handleBoardMouseDown}>
          {elements.map((el) => (
            <BoardElement
              key={el.id}
              el={el}
              onDragStart={startDrag}
              onResizeStart={startResize}
              onChange={updateElement}
              onRemove={removeElement}
              onFocusFront={bringToFront}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
