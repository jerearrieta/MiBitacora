'use client';

import { useEffect, useRef, useState } from 'react';
import { confirmDelete } from '../lib/swalConfirm';

export default function BoardElement({ el, onDragStart, onResizeStart, onChange, onRemove, onFocusFront }) {
  const [z, setZ] = useState(1);
  const [dragging, setDragging] = useState(false);
  const textRef = useRef(null);

  // Set initial text content once (uncontrolled), so typing never fights React re-renders.
  useEffect(() => {
    if (el.type === 'text' && textRef.current) {
      textRef.current.innerText = el.content || '';
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function focusFront() {
    setZ(onFocusFront());
  }

  async function handleRemoveClick(e) {
    e.stopPropagation();
    const confirmed = await confirmDelete('Se eliminará este elemento del pizarrón.');
    if (!confirmed) return;
    onRemove(el.id);
  }

  const style = { left: el.x, top: el.y, width: el.w, height: el.h, zIndex: z };

  if (el.type === 'text') {
    return (
      <div className={`el text-el${dragging ? ' dragging' : ''}`} style={style} onMouseDown={focusFront}>
        <div className="el-close" onClick={handleRemoveClick}>✕</div>
        <div
          className="text-drag"
          onMouseDown={(e) => { onDragStart(e, el, setDragging); }}
        >
          <span></span><span></span><span></span>
        </div>
        <div
          ref={textRef}
          className="text-content"
          contentEditable
          suppressContentEditableWarning
          onMouseDown={(e) => e.stopPropagation()}
          onInput={(e) => onChange(el.id, { content: e.currentTarget.innerText })}
        />
        <div
          className="resize-handle"
          onMouseDown={(e) => { e.stopPropagation(); onResizeStart(e, el, 'free'); }}
        />
      </div>
    );
  }

  return (
    <div
      className={`el img-el${dragging ? ' dragging' : ''}`}
      style={style}
      onMouseDown={(e) => { focusFront(); onDragStart(e, el, setDragging); }}
    >
      <div className="el-close" onClick={handleRemoveClick}>✕</div>
      <img src={el.content} alt="" draggable={false} />
      <div
        className="resize-handle"
        onMouseDown={(e) => { e.stopPropagation(); onResizeStart(e, el, 'locked'); }}
      />
    </div>
  );
}
