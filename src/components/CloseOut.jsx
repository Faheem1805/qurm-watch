import { useEffect, useState } from 'react';
import { downscaleFile, patch, go } from '../lib.js';

/** Close-out form: after photo + items + kg, marks the report cleared. */
export default function CloseOut({ report, afterPhoto, setAfterPhoto }) {
  const [items, setItems] = useState('');
  const [kg, setKg] = useState('');
  const [note, setNote] = useState('');
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);
  useEffect(() => { setErr(''); }, [afterPhoto, items]);

  const pick = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (f) setAfterPhoto(await downscaleFile(f));
  };

  const save = async () => {
    setErr('');
    if (!afterPhoto) return setErr('An "after" photo is required to prove removal.');
    if (items === '' || Number(items) < 0) return setErr('Enter how many items were removed.');
    setSaving(true);
    await patch(report.id, {
      status: 'cleared',
      after: { photo: afterPhoto, at: Date.now(), items: Number(items), kg: kg === '' ? null : Number(kg), note: note.trim() },
    });
    go(`/report/${report.id}`);
  };

  return (
    <section className="card">
      <h2>Close out</h2>
      <p className="muted small">Take the “after” photo from the same viewpoint as the original, then record what was removed.</p>
      {afterPhoto ? (
        <div className="pair mt-s">
          <figure><img src={report.closeup} alt="Before" /><figcaption>Before</figcaption></figure>
          <figure><img src={afterPhoto} alt="After" /><figcaption>After</figcaption></figure>
        </div>
      ) : null}
      <label className="file-btn mt-s">
        <input type="file" accept="image/*" capture="environment" onChange={pick} />
        <span className="btn secondary block">{afterPhoto ? 'Replace after photo (file/camera)' : 'Add after photo (file/camera)'}</span>
      </label>
      <div className="grid2 mt">
        <label className="field">
          <span>Items removed</span>
          <input type="number" inputMode="numeric" min="0" value={items} onChange={(e) => setItems(e.target.value)} />
        </label>
        <label className="field">
          <span>Estimated kg</span>
          <input type="number" inputMode="decimal" min="0" step="0.1" value={kg} onChange={(e) => setKg(e.target.value)} />
        </label>
      </div>
      <label className="field">
        <span>Note (optional)</span>
        <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. net cut free from roots" />
      </label>
      {err && <p className="error small" role="alert">{err}</p>}
      <button className="btn primary block lg" disabled={saving} onClick={save}>{saving ? 'Saving…' : 'Mark as cleared'}</button>
    </section>
  );
}
