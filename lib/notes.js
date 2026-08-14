const INDEX_KEY = 'pizarra_index';
const NOTE_PREFIX = 'pizarra_note_';

export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function getIndex() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(INDEX_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

export function saveIndex(index) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(INDEX_KEY, JSON.stringify(index));
  } catch (e) {
    // storage full or unavailable, fail silently for this personal tool
  }
}

export function getNote(id) {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(NOTE_PREFIX + id);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

export function saveNote(note) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(NOTE_PREFIX + note.id, JSON.stringify(note));
  } catch (e) {
    // storage full (e.g. too many/large images) - fail silently for this personal tool
  }
}

export function deleteNote(id) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(NOTE_PREFIX + id);
  } catch (e) {
    // ignore
  }
}

export function buildPreview(elements) {
  const firstText = (elements || []).find(
    (e) => e.type === 'text' && e.content && e.content.trim()
  );
  const imgCount = (elements || []).filter((e) => e.type === 'image').length;
  if (firstText) return firstText.content.trim().slice(0, 140);
  if (imgCount) return `🖼 Nota con ${imgCount} imagen${imgCount > 1 ? 'es' : ''}`;
  return 'Nota vacía';
}
