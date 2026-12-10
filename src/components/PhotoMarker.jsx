import { useRef, useState } from 'react';

/**
 * Shows a photo and lets the user draw rectangles over it with pointer events.
 * Boxes are stored normalised (0..1) so they survive any display size.
 */
export default function PhotoMarker({ src, boxes = [], onChange, readOnly = false, alt = '' }) {
  const ref = useRef(null);
  const [draft, setDraft] = useState(null);
  const start = useRef(null);

  const point = (e) => {
    const r = ref.current.getBoundingClientRect();
    return {
      x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)),
      y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)),
    };
  };
  const down = (e) => {
    if (readOnly) return;
    e.preventDefault();
    ref.current.setPointerCapture(e.pointerId);
    start.current = point(e);
    setDraft({ ...start.current, w: 0, h: 0 });
  };
  const move = (e) => {
    if (!start.current) return;
    const p = point(e);
    const s = start.current;
    setDraft({ x: Math.min(s.x, p.x), y: Math.min(s.y, p.y), w: Math.abs(p.x - s.x), h: Math.abs(p.y - s.y) });
  };
  const up = () => {
    if (!start.current) return;
    start.current = null;
    if (draft && draft.w > 0.02 && draft.h > 0.02) onChange?.([...boxes, draft]);
    setDraft(null);
  };

  const all = draft ? [...boxes, draft] : boxes;
  return (
    <div className="marker-wrap">
      <div
        ref={ref}
        className={`marker ${readOnly ? '' : 'drawable'}`}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <img src={src} alt={alt} draggable={false} />
        {all.map((b, i) => (
          <div
            key={i}
            className="box"
            style={{ left: `${b.x * 100}%`, top: `${b.y * 100}%`, width: `${b.w * 100}%`, height: `${b.h * 100}%` }}
          >
            <span>{i + 1}</span>
          </div>
        ))}
      </div>
      {!readOnly && (
        <div className="row gap-s mt-s">
          <button type="button" className="btn small ghost" disabled={!boxes.length} onClick={() => onChange(boxes.slice(0, -1))}>
            Undo last box
          </button>
          <button type="button" className="btn small ghost" disabled={!boxes.length} onClick={() => onChange([])}>
            Clear boxes
          </button>
          <span className="muted small">{boxes.length} marked</span>
        </div>
      )}
    </div>
  );
}
