import { useEffect, useRef, useState, useCallback } from 'react';
import { getAll, getOne } from './lib.js';

/** All reports, refreshed whenever storage changes. */
export function useReports() {
  const [reports, setReports] = useState(null);
  useEffect(() => {
    let alive = true;
    const load = () => getAll().then((l) => alive && setReports(l));
    load();
    window.addEventListener('qw-data', load);
    return () => {
      alive = false;
      window.removeEventListener('qw-data', load);
    };
  }, []);
  return reports;
}

export function useReport(id) {
  const [report, setReport] = useState(undefined);
  useEffect(() => {
    let alive = true;
    const load = () => getOne(id).then((r) => alive && setReport(r));
    load();
    window.addEventListener('qw-data', load);
    return () => {
      alive = false;
      window.removeEventListener('qw-data', load);
    };
  }, [id]);
  return report;
}

/**
 * Compass heading from DeviceOrientation.
 * status: 'idle' | 'waiting' | 'live' | 'unavailable' | 'denied'
 * Handles iOS permission prompt and webkitCompassHeading.
 */
export function useHeading() {
  const [heading, setHeading] = useState(null);
  const [status, setStatus] = useState('idle');
  const cleanup = useRef(null);

  const start = useCallback(async () => {
    if (cleanup.current) return;
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      setStatus('unavailable');
      return;
    }
    let denied = false;
    try {
      if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        const res = await DeviceOrientationEvent.requestPermission();
        // Still listen: some browsers report 'denied' but deliver events anyway.
        denied = res !== 'granted';
      }
    } catch {
      // requestPermission threw (e.g. not a user gesture / unsupported): fall through and just listen.
    }
    setStatus('waiting');
    let got = false;
    const handler = (e) => {
      let h = null;
      if (typeof e.webkitCompassHeading === 'number') h = e.webkitCompassHeading;
      else if ((e.type === 'deviceorientationabsolute' || e.absolute) && typeof e.alpha === 'number')
        h = (360 - e.alpha) % 360;
      if (h != null && !isNaN(h)) {
        got = true;
        setHeading(h);
        setStatus('live');
      }
    };
    const evt = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
    window.addEventListener(evt, handler, true);
    const timer = setTimeout(() => {
      if (!got) setStatus(denied ? 'denied' : 'unavailable');
    }, 3500);
    cleanup.current = () => {
      clearTimeout(timer);
      window.removeEventListener(evt, handler, true);
    };
  }, []);

  useEffect(() => () => cleanup.current && cleanup.current(), []);
  return { heading, status, start };
}

/** Continuous GPS position via watchPosition. */
export function useWatchPosition(active = true) {
  const [pos, setPos] = useState(null);
  const [error, setError] = useState(null);
  useEffect(() => {
    if (!active) return;
    if (!('geolocation' in navigator)) {
      setError('Geolocation is not available in this browser.');
      return;
    }
    const id = navigator.geolocation.watchPosition(
      (p) => {
        setError(null);
        setPos({ lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy, at: p.timestamp });
      },
      (err) => setError(err.message || 'Could not get location.'),
      { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 }
    );
    return () => navigator.geolocation.clearWatch(id);
  }, [active]);
  return { pos, error };
}

/** True while the media query matches (used to mount wide-screen-only parts such as the dashboard map). */
export function useMedia(query) {
  const get = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia(query).matches;
  const [match, setMatch] = useState(get);
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    on();
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, [query]);
  return match;
}
