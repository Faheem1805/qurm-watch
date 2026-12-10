import { TYPES } from '../lib.js';

export function PriorityBadge({ p }) {
  if (!p) return null;
  return (
    <span className={`badge pri-${p.level}`} title={`Priority score ${p.score} of 8`}>
      {p.level === 'high' ? 'High' : p.level === 'medium' ? 'Medium' : 'Low'} priority · {p.score}
    </span>
  );
}

export function StatusBadge({ s }) {
  return <span className={`badge st-${s}`}>{s[0].toUpperCase() + s.slice(1)}</span>;
}

export function DemoBadge({ r }) {
  return r?.demo ? <span className="badge demo">DEMO</span> : null;
}

export function TypeLabel({ t }) {
  return <>{TYPES[t]?.label || t}</>;
}

export function Arrow({ rotate = 0, size = 160 }) {
  return (
    <svg className="arrow" width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="47" className="dial" />
      <g style={{ transform: `rotate(${rotate}deg)`, transformOrigin: '50px 50px', transition: 'transform 0.25s ease-out' }}>
        <path d="M50 10 L66 58 L50 50 L34 58 Z" className="needle" />
        <path d="M50 90 L60 62 L50 66 L40 62 Z" className="tail" />
      </g>
      <circle cx="50" cy="50" r="4" className="hub" />
    </svg>
  );
}
