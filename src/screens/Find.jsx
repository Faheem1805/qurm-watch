import { useEffect, useRef, useState } from 'react';
import { useHeading, useReport, useWatchPosition } from '../hooks.js';
import { Arrow, DemoBadge, PriorityBadge, StatusBadge, TypeLabel } from '../components/Bits.jsx';
import { PickerMap } from '../components/LeafletMap.jsx';
import PhotoMarker from '../components/PhotoMarker.jsx';
import CloseOut from '../components/CloseOut.jsx';
import { bearing, compassDir, fmtDist, haversine, captureVideo } from '../lib.js';

function LineUpCamera({ report, onCapture }) {
  const video = useRef(null);
  const stream = useRef(null);
  const [state, setState] = useState('idle'); // idle | starting | live | error
  const [msg, setMsg] = useState('');
  const [opacity, setOpacity] = useState(0.45);
  const [ghost, setGhost] = useState('closeup');

  const stop = () => {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    setState('idle');
  };
  useEffect(() => () => stream.current?.getTracks().forEach((t) => t.stop()), []);

  const start = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setState('error');
      setMsg('Live camera is not available in this browser (it needs HTTPS and camera support). Use “Add after photo” below instead.');
      return;
    }
    setState('starting');
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      stream.current = s;
      video.current.srcObject = s;
      await video.current.play().catch(() => {});
      setState('live');
    } catch (e) {
      setState('error');
      setMsg(`Camera unavailable (${e.name || 'error'}). Use “Add after photo” below instead.`);
    }
  };

  const capture = () => {
    const d = captureVideo(video.current);
    if (d) {
      onCapture(d);
      stop();
    }
  };

  const ghostSrc = ghost === 'landmark' && report.landmark ? report.landmark : report.closeup;

  return (
    <section className="card">
      <h2>Line up the shot</h2>
      <p className="muted small">The original photo is overlaid on the live camera. Move until they match, then capture the “after” photo from the same viewpoint.</p>
      <div className={`lineup ${state === 'live' ? 'on' : ''}`}>
        <video ref={video} playsInline muted autoPlay />
        {state === 'live' && <img className="ghost" src={ghostSrc} style={{ opacity }} alt="" />}
        {state !== 'live' && (
          <div className="lineup-idle">
            {state === 'error' ? <p>{msg}</p> : <img src={ghostSrc} alt="Original" />}
          </div>
        )}
      </div>
      <div className="row gap-s mt-s wrap">
        <div className="seg">
          <button type="button" className={ghost === 'closeup' ? 'on' : ''} onClick={() => setGhost('closeup')}>Close-up</button>
          <button type="button" className={ghost === 'landmark' ? 'on' : ''} disabled={!report.landmark} onClick={() => setGhost('landmark')}>Landmark</button>
        </div>
      </div>
      <label className="field mt-s">
        <span>Overlay opacity: {Math.round(opacity * 100)}%</span>
        <input type="range" min="0" max="1" step="0.05" value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} />
      </label>
      {state !== 'live' ? (
        <button className="btn secondary block" onClick={start} disabled={state === 'starting'}>
          {state === 'starting' ? 'Starting camera…' : 'Start camera'}
        </button>
      ) : (
        <div className="grid2">
          <button className="btn secondary" onClick={capture}>Capture after photo</button>
          <button className="btn ghost" onClick={stop}>Stop camera</button>
        </div>
      )}
    </section>
  );
}

export default function Find({ id }) {
  const report = useReport(id);
  const { pos, error } = useWatchPosition(true);
  const { heading, status: hStatus, start: startCompass } = useHeading();
  const [afterPhoto, setAfterPhoto] = useState(null);

  if (report === undefined) return <div className="screen"><p className="muted">Loading…</p></div>;
  if (!report) return <div className="screen"><p>Report not found on this device.</p><a className="btn" href="#/dashboard">Back to dashboard</a></div>;

  const dist = pos ? haversine(pos.lat, pos.lng, report.lat, report.lng) : null;
  const brg = pos ? bearing(pos.lat, pos.lng, report.lat, report.lng) : null;
  const relative = heading != null && brg != null;
  const rotate = brg == null ? 0 : relative ? brg - heading : brg;
  const close = dist != null && dist < Math.max(10, (pos?.accuracy || 0));

  return (
    <div className="screen">
      <a className="back" href={`#/report/${report.id}`}>‹ Report details</a>
      <h1 className="title">Find mode</h1>
      <div className="row gap-s wrap">
        <DemoBadge r={report} /><PriorityBadge p={report.priority} /><StatusBadge s={report.status} />
        <span className="muted small"><TypeLabel t={report.type} /> · {report.size}</span>
      </div>

      <div className="cols">
      <div>
      <section className="card find-card">
        <div className="find-main">
          <Arrow rotate={rotate} />
          <div>
            <div className="dist">{fmtDist(dist)}</div>
            {brg != null ? (
              <div className="small">
                Bearing <strong>{Math.round(brg)}° {compassDir(brg)}</strong>
                <br />
                {relative ? 'Arrow points relative to where your phone faces.' : 'Arrow is relative to north (no live compass).'}
              </div>
            ) : (
              <div className="small muted">{error || 'Waiting for GPS…'}</div>
            )}
            {pos && <div className="small muted">Your GPS accuracy ±{Math.round(pos.accuracy)} m</div>}
            {close && <div className="ok small"><strong>You are within GPS range — compare with the photos.</strong></div>}
          </div>
        </div>
        {hStatus === 'idle' && <button className="btn ghost block mt-s" onClick={startCompass}>Enable live compass</button>}
        {hStatus === 'waiting' && <p className="muted small mt-s">Waiting for compass…</p>}
        {(hStatus === 'unavailable' || hStatus === 'denied') && <p className="muted small mt-s">No compass reading on this device. Use the bearing in degrees.</p>}
        {hStatus === 'live' && <p className="muted small mt-s">Phone heading {Math.round(heading)}° {compassDir(heading)}</p>}
        <PickerMap value={{ lat: report.lat, lng: report.lng }} extra={pos} readOnly height={200} />
      </section>

      <section className="card">
        <h2>What you are looking for</h2>
        <p className="small">
          Reporter faced <strong>{report.heading != null ? `${Math.round(report.heading)}° ${compassDir(report.heading)}` : 'unknown direction'}</strong>
          {report.accuracy != null && <> · reported GPS ±{Math.round(report.accuracy)} m</>}
        </p>
        {report.note && <p className="small">“{report.note}”</p>}
        <PhotoMarker src={report.closeup} boxes={report.boxes} readOnly alt="Close-up" />
        {report.landmark && (
          <>
            <h3 className="mt">Landmark view</h3>
            <img className="preview" src={report.landmark} alt="Landmark" />
          </>
        )}
      </section>

      </div>
      <div>
      {report.status !== 'cleared' ? (
        <>
          <LineUpCamera report={report} onCapture={setAfterPhoto} />
          <CloseOut report={report} afterPhoto={afterPhoto} setAfterPhoto={setAfterPhoto} />
        </>
      ) : (
        <p className="ok">This report is already cleared. <a href={`#/report/${report.id}`}>See before/after</a></p>
      )}
      </div>
      </div>
    </div>
  );
}
