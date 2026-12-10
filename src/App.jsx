import { useEffect, useState } from 'react';
import Report from './screens/Report.jsx';
import Find from './screens/Find.jsx';
import Detail from './screens/Detail.jsx';
import Dashboard from './screens/Dashboard.jsx';
import { MapScreen, Home, About } from './screens/Pages.jsx';
import ThemeToggle from './components/ThemeToggle.jsx';

function useHash() {
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const on = () => {
      setHash(window.location.hash);
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return hash.replace(/^#/, '') || '/';
}

function route(path) {
  const parts = path.split('/').filter(Boolean);
  if (parts[0] === 'report' && parts[1]) return { key: 'detail', el: <Detail id={decodeURIComponent(parts[1])} /> };
  if (parts[0] === 'report') return { key: 'report', el: <Report /> };
  if (parts[0] === 'find' && parts[1]) return { key: 'find', el: <Find id={decodeURIComponent(parts[1])} /> };
  if (parts[0] === 'map') return { key: 'map', el: <MapScreen /> };
  if (parts[0] === 'dashboard') return { key: 'dashboard', el: <Dashboard /> };
  if (parts[0] === 'about') return { key: 'about', el: <About /> };
  return { key: 'home', el: <Home /> };
}

const NAV = [
  { key: 'report', href: '#/report', label: 'Report', icon: 'M12 5v14M5 12h14' },
  { key: 'map', href: '#/map', label: 'Map', icon: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Zm0 0v14m6-12v14' },
  { key: 'dashboard', href: '#/dashboard', label: 'Dashboard', icon: 'M4 6h16M4 12h16M4 18h10' },
  { key: 'about', href: '#/about', label: 'About', icon: 'M12 8h.01M11 12h1v5h1M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z' },
];

export default function App() {
  const path = useHash();
  const { key, el } = route(path);
  const active = key === 'detail' || key === 'find' ? 'dashboard' : key;
  return (
    <div className={`app ${key === 'map' ? 'full' : ''}`}>
      <header className="top">
        <div className="top-inner">
        <a href="#/" className="brand">
          <svg width="30" height="30" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#f6c453" /><path d="M32 12 L42 40 L32 34 L22 40 Z" fill="#0f5c5a" /><path d="M14 50c6-4 12-4 18 0s12 4 18 0" stroke="#0f5c5a" strokeWidth="4" fill="none" strokeLinecap="round" /></svg>
          <span>
            <b>Qurm Watch</b>
            <small>Report it, find it again, prove it is gone.</small>
          </span>
        </a>
        <nav className="topnav" aria-label="Main">
          {NAV.map((n) => (
            <a key={n.key} href={n.href} className={active === n.key ? 'on' : ''} aria-current={active === n.key ? 'page' : undefined}>{n.label}</a>
          ))}
        </nav>
        <ThemeToggle />
        </div>
      </header>
      <main key={path}>{el}</main>
      <nav className="tabs" aria-label="Main (bottom)">
        {NAV.map((n) => (
          <a key={n.key} href={n.href} className={active === n.key ? 'on' : ''} aria-current={active === n.key ? 'page' : undefined}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={n.icon} /></svg>
            <span>{n.label}</span>
          </a>
        ))}
      </nav>
    </div>
  );
}
