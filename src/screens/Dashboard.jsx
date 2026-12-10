import { useState } from 'react';
import { useMedia, useReports } from '../hooks.js';
import { ReportsMap } from '../components/LeafletMap.jsx';
import { DemoBadge, PriorityBadge, StatusBadge, TypeLabel } from '../components/Bits.jsx';
import { STATUSES, patch, toCSV, download, timeAgo, clearAll } from '../lib.js';
import { seedDemo } from '../demo.js';

function Row({ r }) {
  const [crew, setCrew] = useState(r.crew || '');
  const assign = async () => {
    if (!crew.trim()) return;
    await patch(r.id, { crew: crew.trim(), status: r.status === 'cleared' ? 'cleared' : 'assigned', assignedAt: Date.now() });
  };
  const setStatus = async (s) => {
    if (s === 'cleared' && !r.after) {
      if (!window.confirm('Clearing without an after photo means there is no proof of removal. Use "Find & close out" to add one. Mark cleared anyway?')) return;
    }
    await patch(r.id, { status: s });
  };
  return (
    <li className="card item">
      <a href={`#/report/${r.id}`} className="thumb"><img src={r.closeup} alt="" /></a>
      <div className="item-body">
        <div className="row gap-s wrap">
          <DemoBadge r={r} /><PriorityBadge p={r.priority} /><StatusBadge s={r.status} />
        </div>
        <a href={`#/report/${r.id}`} className="item-title"><TypeLabel t={r.type} /> · {r.size}</a>
        <div className="muted small">{timeAgo(r.createdAt)}{r.crew ? ` · crew: ${r.crew}` : ''}{r.after ? ` · ${r.after.items} items, ${r.after.kg ?? '?'} kg` : ''}</div>
        <div className="row gap-s mt-s">
          <input className="grow" placeholder="Crew name" value={crew} onChange={(e) => setCrew(e.target.value)} aria-label="Crew name" />
          <button className="btn small" onClick={assign} disabled={!crew.trim()}>Assign</button>
        </div>
        <div className="row gap-s mt-s">
          <select value={r.status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          {r.status !== 'cleared' && <a className="btn small secondary grow" href={`#/find/${r.id}`}>Find &amp; close out</a>}
        </div>
      </div>
    </li>
  );
}

export default function Dashboard() {
  const reports = useReports();
  const [filter, setFilter] = useState('all');
  const [busy, setBusy] = useState(false);
  const wide = useMedia('(min-width: 1100px)');
  if (!reports) return <div className="screen"><p className="muted">Loading…</p></div>;

  const counts = STATUSES.reduce((a, s) => ({ ...a, [s]: reports.filter((r) => r.status === s).length }), {});
  const cleared = reports.filter((r) => r.after);
  const kg = cleared.reduce((a, r) => a + (Number(r.after.kg) || 0), 0);
  const items = cleared.reduce((a, r) => a + (Number(r.after.items) || 0), 0);
  const demoCount = reports.filter((r) => r.demo).length;

  const list = reports
    .filter((r) => filter === 'all' || r.status === filter)
    .sort((a, b) => (b.priority?.score || 0) - (a.priority?.score || 0) || a.createdAt - b.createdAt);

  const exportCSV = () => download(`qurm-watch-reports-${new Date().toISOString().slice(0, 10)}.csv`, toCSV(reports));
  const demo = async () => { setBusy(true); await seedDemo(); setBusy(false); };
  const wipe = async () => { if (window.confirm('Delete ALL reports stored on this device? This cannot be undone.')) await clearAll(); };

  return (
    <div className="screen">
      <h1 className="title">Caretaker dashboard</h1>
      <div className="dash">
      <div>
      <div className="stats">
        <button className={`stat st-open ${filter === 'open' ? 'sel' : ''}`} onClick={() => setFilter('open')}><b>{counts.open}</b><span>Open</span></button>
        <button className={`stat st-assigned ${filter === 'assigned' ? 'sel' : ''}`} onClick={() => setFilter('assigned')}><b>{counts.assigned}</b><span>Assigned</span></button>
        <button className={`stat st-cleared ${filter === 'cleared' ? 'sel' : ''}`} onClick={() => setFilter('cleared')}><b>{counts.cleared}</b><span>Cleared</span></button>
      </div>
      <p className="muted small">
        {reports.length} report(s) on this device{demoCount ? `, ${demoCount} of them DEMO` : ''}.
        {cleared.length > 0 && ` Recorded removals: ${items} item(s), ${kg.toFixed(1)} kg.`}
      </p>
      <div className="chips">
        {['all', ...STATUSES].map((s) => (
          <button key={s} className={filter === s ? 'on' : ''} onClick={() => setFilter(s)}>{s[0].toUpperCase() + s.slice(1)}</button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="card empty">
          <p>{reports.length ? 'No reports with this status.' : 'No reports yet.'}</p>
          {!reports.length && <a className="btn primary" href="#/report">Make the first report</a>}
        </div>
      ) : (
        <ul className="list">{list.map((r) => <Row key={r.id + r.status + (r.crew || '')} r={r} />)}</ul>
      )}

      <section className="card">
        <h2>Data</h2>
        <div className="grid2">
          <button className="btn secondary" onClick={exportCSV} disabled={!reports.length}>Export CSV</button>
          <button className="btn secondary" onClick={demo} disabled={busy}>{busy ? 'Loading…' : 'Load demo data'}</button>
        </div>
        <button className="btn danger block mt-s" onClick={wipe} disabled={!reports.length}>Clear all data</button>
        <p className="muted small mt-s">Demo data adds 5 reports labelled DEMO with generated placeholder images. CSV export excludes images.</p>
      </section>
      </div>
      {wide && (
        <aside className="dash-map" aria-label="Map of the reports shown">
          <ReportsMap reports={list} />
        </aside>
      )}
      </div>
    </div>
  );
}
