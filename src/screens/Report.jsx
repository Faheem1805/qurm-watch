import { useEffect, useState } from 'react';
import PhotoMarker from '../components/PhotoMarker.jsx';
import { PickerMap } from '../components/LeafletMap.jsx';
import { PriorityBadge } from '../components/Bits.jsx';
import { useHeading } from '../hooks.js';
import { TYPES, SIZES, priority, downscaleFile, upsert, newId, go, compassDir } from '../lib.js';

function PhotoInput({ label, hint, value, onChange }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const pick = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    setBusy(true);
    setErr('');
    try {
      onChange(await downscaleFile(f));
    } catch (x) {
      setErr(x.message);
    }
    setBusy(false);
  };
  return (
    <div>
      <label className="file-btn">
        <input type="file" accept="image/*" capture="environment" onChange={pick} />
        <span className="btn secondary block">{busy ? 'Processing…' : value ? `Retake ${label.toLowerCase()}` : `Take ${label.toLowerCase()}`}</span>
      </label>
      {hint && <p className="muted small mt-s">{hint}</p>}
      {err && <p className="error small">{err}</p>}
    </div>
  );
}

export default function Report() {
  const [closeup, setCloseup] = useState(null);
  const [boxes, setBoxes] = useState([]);
  const [landmark, setLandmark] = useState(null);
  const [loc, setLoc] = useState(null); // {lat,lng,accuracy,source}
  const [gpsState, setGpsState] = useState('');
  const { heading: liveHeading, status: hStatus, start: startCompass } = useHeading();
  const [heading, setHeading] = useState(null);
  const [type, setType] = useState('net');
  const [size, setSize] = useState('medium');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const p = priority(type, size);

  // Drop a stale validation message once the missing photo or location has been added.
  useEffect(() => { setError(''); }, [closeup, loc]);

  const getGPS = () => {
    if (!('geolocation' in navigator)) {
      setGpsState('GPS not available in this browser — tap the map to drop a pin.');
      return;
    }
    setGpsState('Getting position…');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy, source: 'gps' });
        setGpsState('');
      },
      (err) => setGpsState(`Could not get GPS (${err.message || 'denied'}). Tap the map to drop a pin instead.`),
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
    );
  };

  const submit = async () => {
    setError('');
    if (!closeup) return setError('Please add a close-up photo of the debris.');
    if (!loc) return setError('Please add a location (GPS or tap the map).');
    setSaving(true);
    const r = {
      id: newId(),
      demo: false,
      createdAt: Date.now(),
      type,
      size,
      note: note.trim(),
      lat: loc.lat,
      lng: loc.lng,
      accuracy: loc.accuracy ?? null,
      locSource: loc.source,
      heading,
      closeup,
      landmark,
      boxes,
      priority: p,
      status: 'open',
      crew: '',
    };
    await upsert(r);
    go(`/report/${r.id}`);
  };

  return (
    <div className="screen">
      <h1 className="title">Report debris</h1>
      <p className="lead">Four quick steps. Your report helps a crew find this exact spot later.</p>

      <div className="cols report-cols">
      <div>
      <section className="card">
        <h2><span className="step">1</span> Close-up photo</h2>
        <PhotoInput label="Close-up photo" value={closeup} onChange={(d) => { setCloseup(d); setBoxes([]); }}
          hint="Get close enough that the debris fills most of the frame." />
        {closeup && (
          <div className="mt">
            <h3>Mark the debris</h3>
            <p className="muted small">Drag on the photo to draw a box around each piece of debris.</p>
            <PhotoMarker src={closeup} boxes={boxes} onChange={setBoxes} alt="Close-up of debris" />
            <p className="note small">AI-assisted marking is planned; for now the reporter marks debris by hand.</p>
          </div>
        )}
      </section>

      <section className="card">
        <h2><span className="step">2</span> Landmark photo</h2>
        <PhotoInput label="Wide landmark photo" value={landmark} onChange={setLandmark}
          hint="Step back and include something recognisable (a big mangrove, a post, the channel) so the crew can find the spot." />
        {landmark && <img className="preview mt-s" src={landmark} alt="Landmark view" />}
      </section>

      </div>
      <div>
      <section className="card">
        <h2><span className="step">3</span> Location &amp; direction</h2>
        <button type="button" className="btn secondary block" onClick={getGPS}>Use my GPS location</button>
        {gpsState && <p className="muted small mt-s">{gpsState}</p>}
        {loc && (
          <p className="small mt-s">
            <strong>{loc.lat.toFixed(5)}, {loc.lng.toFixed(5)}</strong>{' '}
            {loc.source === 'gps' ? <>· accuracy ±{Math.round(loc.accuracy)} m</> : <>· pin placed by hand</>}
          </p>
        )}
        <p className="muted small mt-s">No GPS or poor accuracy? Tap the map to place or move the pin.</p>
        <PickerMap value={loc} onPick={(ll) => setLoc({ ...ll, accuracy: null, source: 'manual' })} />

        <div className="heading-box mt">
          <h3>Camera direction (compass)</h3>
          {hStatus === 'idle' && (
            <button type="button" className="btn ghost block" onClick={startCompass}>Start compass</button>
          )}
          {hStatus === 'waiting' && <p className="muted small">Waiting for compass…</p>}
          {(hStatus === 'unavailable' || hStatus === 'denied') && (
            <p className="muted small">No compass reading ({hStatus === 'denied' ? 'no sensor, or permission blocked' : 'no sensor on this device'}). The report will be saved without a heading.</p>
          )}
          {hStatus === 'live' && (
            <>
              <p className="small">Point the phone the way you took the landmark photo, then lock it.</p>
              <div className="row gap-s">
                <span className="big-num">{Math.round(liveHeading)}° {compassDir(liveHeading)}</span>
                <button type="button" className="btn small" onClick={() => setHeading(liveHeading)}>Lock heading</button>
              </div>
            </>
          )}
          {heading != null && <p className="small ok mt-s">Saved heading: {Math.round(heading)}° {compassDir(heading)}</p>}
        </div>
      </section>

      <section className="card">
        <h2><span className="step">4</span> What is it?</h2>
        <label className="field">
          <span>Debris type</span>
          <select value={type} onChange={(e) => setType(e.target.value)}>
            {Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </label>
        <div className="field">
          <span>Size</span>
          <div className="seg">
            {Object.entries(SIZES).map(([k, v]) => (
              <button type="button" key={k} className={size === k ? 'on' : ''} onClick={() => setSize(k)} title={v.label}>
                {k[0].toUpperCase() + k.slice(1)}
              </button>
            ))}
          </div>
          <span className="muted small">{SIZES[size].label}</span>
        </div>
        <label className="field">
          <span>Note (optional)</span>
          <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. net wrapped around roots, at low tide only" />
        </label>
        <div className="row between">
          <span className="muted small">Priority</span>
          <PriorityBadge p={p} />
        </div>
        {TYPES[type].gear && <p className="muted small mt-s">Fishing gear is prioritised: nets, traps and line entangle turtles and dugongs.</p>}
      </section>

      <div className="report-submit">
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn primary block lg" disabled={saving} onClick={submit}>{saving ? 'Saving…' : 'Submit report'}</button>
      <p className="muted small mt-s">Saved on this device only (prototype).</p>
      </div>
      </div>
      </div>
    </div>
  );
}
