import { useState } from 'react';
import { useReport } from '../hooks.js';
import { DemoBadge, PriorityBadge, StatusBadge, TypeLabel } from '../components/Bits.jsx';
import PhotoMarker from '../components/PhotoMarker.jsx';
import { PickerMap } from '../components/LeafletMap.jsx';
import { compassDir, fmtTime } from '../lib.js';

function Compare({ before, after }) {
  const [x, setX] = useState(50);
  return (
    <div className="compare">
      <img src={before} alt="Before" />
      <div className="compare-after" style={{ clipPath: `inset(0 0 0 ${x}%)` }}>
        <img src={after} alt="After" />
      </div>
      <div className="compare-line" style={{ left: `${x}%` }} />
      <input aria-label="Compare before and after" type="range" min="0" max="100" value={x} onChange={(e) => setX(Number(e.target.value))} />
      <span className="tag l">Before</span>
      <span className="tag r">After</span>
    </div>
  );
}

export default function Detail({ id }) {
  const r = useReport(id);
  if (r === undefined) return <div className="screen"><p className="muted">Loading…</p></div>;
  if (!r) return <div className="screen"><p>Report not found on this device.</p><a className="btn" href="#/dashboard">Back to dashboard</a></div>;

  return (
    <div className="screen">
      <a className="back" href="#/dashboard">‹ Dashboard</a>
      <h1 className="title"><TypeLabel t={r.type} /> <span className="muted id">{r.id}</span></h1>
      <div className="row gap-s wrap">
        <DemoBadge r={r} /><PriorityBadge p={r.priority} /><StatusBadge s={r.status} />
      </div>
      {r.demo && <p className="note small mt-s">This is a DEMO report with generated placeholder images. It is not a real sighting.</p>}

      <div className="cols">
      <div>
      {r.status === 'cleared' && r.after ? (
        <section className="card">
          <h2>Proof of removal</h2>
          <div className="pair">
            <figure><img src={r.closeup} alt="Before" /><figcaption>Before · {fmtTime(r.createdAt)}</figcaption></figure>
            <figure><img src={r.after.photo} alt="After" /><figcaption>After · {fmtTime(r.after.at)}</figcaption></figure>
          </div>
          <h3 className="mt">Slide to compare</h3>
          <Compare before={r.closeup} after={r.after.photo} />
          <dl className="facts mt">
            <dt>Items removed</dt><dd>{r.after.items ?? '—'}</dd>
            <dt>Estimated weight</dt><dd>{r.after.kg != null ? `${r.after.kg} kg` : '—'}</dd>
            <dt>Crew</dt><dd>{r.crew || '—'}</dd>
            {r.after.note && (<><dt>Note</dt><dd>{r.after.note}</dd></>)}
          </dl>
        </section>
      ) : (
        <a className="btn primary block lg mt" href={`#/find/${r.id}`}>Find it &amp; close out</a>
      )}

      <section className="card">
        <h2>Reported photo</h2>
        <PhotoMarker src={r.closeup} boxes={r.boxes} readOnly alt="Close-up" />
        <p className="muted small mt-s">{r.boxes?.length || 0} debris area(s) marked by the reporter.</p>
        {r.landmark && (<><h3 className="mt">Landmark view</h3><img className="preview" src={r.landmark} alt="Landmark" /></>)}
      </section>

      </div>
      <div>
      <section className="card">
        <h2>Details</h2>
        <dl className="facts">
          <dt>Reported</dt><dd>{fmtTime(r.createdAt)}</dd>
          <dt>Size</dt><dd>{r.size}</dd>
          <dt>Location</dt><dd>{r.lat.toFixed(5)}, {r.lng.toFixed(5)}</dd>
          <dt>Accuracy</dt><dd>{r.accuracy != null ? `±${Math.round(r.accuracy)} m` : 'manual pin'} ({r.locSource})</dd>
          <dt>Heading</dt><dd>{r.heading != null ? `${Math.round(r.heading)}° ${compassDir(r.heading)}` : 'not recorded'}</dd>
          <dt>Status</dt><dd>{r.status}{r.crew ? ` · ${r.crew}` : ''}</dd>
          {r.assignedAt && (<><dt>Assigned</dt><dd>{fmtTime(r.assignedAt)}</dd></>)}
          {r.note && (<><dt>Note</dt><dd>{r.note}</dd></>)}
        </dl>
        <PickerMap value={{ lat: r.lat, lng: r.lng }} readOnly height={200} />
      </section>
      </div>
      </div>
    </div>
  );
}
