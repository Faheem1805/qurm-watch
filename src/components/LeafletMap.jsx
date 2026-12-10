import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { TYPES, fmtTime } from '../lib.js';

export const MIRFA = [24.1, 53.45];
const STATUS_COLOR = { open: '#d92d20', assigned: '#f5a524', cleared: '#12a150' };
const PRI_RADIUS = { high: 13, medium: 10, low: 8 };

function baseMap(el, center = MIRFA, zoom = 12) {
  const map = L.map(el, { zoomControl: true }).setView(center, zoom);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map);
  return map;
}

/** Map of all reports, coloured by status, sized by priority. */
export function ReportsMap({ reports, height = '100%' }) {
  const el = useRef(null);
  const map = useRef(null);
  const layer = useRef(null);

  useEffect(() => {
    map.current = baseMap(el.current);
    layer.current = L.layerGroup().addTo(map.current);
    setTimeout(() => map.current?.invalidateSize(), 100);
    return () => map.current.remove();
  }, []);

  useEffect(() => {
    if (!layer.current) return;
    layer.current.clearLayers();
    (reports || []).forEach((r) => {
      const level = r.priority?.level || 'low';
      const m = L.circleMarker([r.lat, r.lng], {
        radius: PRI_RADIUS[level],
        color: level === 'high' ? '#0b3b3a' : '#ffffff',
        weight: level === 'high' ? 4 : 2,
        fillColor: STATUS_COLOR[r.status],
        fillOpacity: 0.9,
      });
      const div = document.createElement('div');
      div.className = 'popup';
      const img = document.createElement('img');
      img.src = r.closeup;
      img.alt = '';
      const title = document.createElement('strong');
      title.textContent = `${r.demo ? 'DEMO · ' : ''}${TYPES[r.type]?.label || r.type}`;
      const meta = document.createElement('div');
      meta.className = 'small muted';
      meta.textContent = `${r.status} · ${level} priority · ${fmtTime(r.createdAt)}`;
      const links = document.createElement('div');
      links.className = 'popup-links';
      const a1 = document.createElement('a');
      a1.href = `#/report/${r.id}`;
      a1.textContent = 'Details';
      links.appendChild(a1);
      if (r.status !== 'cleared') {
        const a2 = document.createElement('a');
        a2.href = `#/find/${r.id}`;
        a2.textContent = 'Find it';
        links.appendChild(a2);
      }
      div.append(img, title, meta, links);
      m.bindPopup(div, { maxWidth: 220 });
      m.addTo(layer.current);
    });
    if (reports?.length) {
      const b = L.latLngBounds(reports.map((r) => [r.lat, r.lng]));
      map.current.fitBounds(b.pad(0.3), { maxZoom: 15 });
    }
  }, [reports]);

  return <div ref={el} className="map" style={{ height }} />;
}

/** Small map for picking/adjusting a point. Tap to place pin. */
export function PickerMap({ value, onPick, height = 240, readOnly = false, extra }) {
  const el = useRef(null);
  const map = useRef(null);
  const pin = useRef(null);
  const extraPin = useRef(null);
  const cb = useRef(onPick);
  cb.current = onPick;

  useEffect(() => {
    map.current = baseMap(el.current, value ? [value.lat, value.lng] : MIRFA, value ? 16 : 12);
    if (!readOnly) map.current.on('click', (e) => cb.current?.({ lat: e.latlng.lat, lng: e.latlng.lng }));
    setTimeout(() => map.current?.invalidateSize(), 100);
    return () => map.current.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!map.current) return;
    if (!value) {
      pin.current?.remove();
      pin.current = null;
      return;
    }
    const ll = [value.lat, value.lng];
    if (!pin.current) {
      pin.current = L.circleMarker(ll, { radius: 11, color: '#fff', weight: 3, fillColor: '#d92d20', fillOpacity: 1 }).addTo(map.current);
    } else pin.current.setLatLng(ll);
    if (!extra) map.current.setView(ll, Math.max(map.current.getZoom(), 16));
  }, [value?.lat, value?.lng]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!map.current) return;
    if (!extra) {
      extraPin.current?.remove();
      extraPin.current = null;
      return;
    }
    const ll = [extra.lat, extra.lng];
    if (!extraPin.current) {
      extraPin.current = L.circleMarker(ll, { radius: 8, color: '#fff', weight: 3, fillColor: '#2563eb', fillOpacity: 1 })
        .bindTooltip('You')
        .addTo(map.current);
      if (value) map.current.fitBounds(L.latLngBounds([ll, [value.lat, value.lng]]).pad(0.3), { maxZoom: 18 });
    } else extraPin.current.setLatLng(ll);
  }, [extra?.lat, extra?.lng]); // eslint-disable-line react-hooks/exhaustive-deps

  return <div ref={el} className="map" style={{ height }} />;
}
