import { get, set, del } from 'idb-keyval';

/* ---------- Storage (IndexedDB via idb-keyval) ---------- */
const KEY = 'qurm-watch-reports-v1';

export async function getAll() {
  return (await get(KEY)) || [];
}
async function saveAll(list) {
  await set(KEY, list);
  window.dispatchEvent(new Event('qw-data'));
}
export async function getOne(id) {
  return (await getAll()).find((r) => r.id === id) || null;
}
export async function upsert(report) {
  const list = await getAll();
  const i = list.findIndex((r) => r.id === report.id);
  if (i >= 0) list[i] = report;
  else list.push(report);
  await saveAll(list);
  return report;
}
export async function patch(id, changes) {
  const r = await getOne(id);
  if (!r) return null;
  return upsert({ ...r, ...changes });
}
export async function addMany(reports) {
  const list = await getAll();
  await saveAll([...list, ...reports]);
}
export async function clearAll() {
  await del(KEY);
  window.dispatchEvent(new Event('qw-data'));
}

export function newId() {
  return 'QW-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();
}

/* ---------- Domain ---------- */
export const TYPES = {
  net: { label: 'Fishing net', base: 6, gear: true },
  trap: { label: 'Fishing trap / gargoor', base: 6, gear: true },
  line: { label: 'Fishing line', base: 6, gear: true },
  plastic: { label: 'Plastic', base: 3, gear: false },
  other: { label: 'Other', base: 1, gear: false },
};
export const SIZES = {
  small: { label: 'Small (fits in a hand)', bonus: 0 },
  medium: { label: 'Medium (needs a bag)', bonus: 1 },
  large: { label: 'Large (needs 2+ people)', bonus: 2 },
};
export const STATUSES = ['open', 'assigned', 'cleared'];

/** Priority score 1-8. Fishing gear high, plastic medium, other low; size raises it. */
export function priority(type, size) {
  const score = (TYPES[type]?.base ?? 1) + (SIZES[size]?.bonus ?? 0);
  const level = score >= 6 ? 'high' : score >= 3 ? 'medium' : 'low';
  return { score, level };
}

/* ---------- Geo ---------- */
const toRad = (d) => (d * Math.PI) / 180;
const toDeg = (r) => (r * 180) / Math.PI;

export function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}
export function bearing(lat1, lng1, lat2, lng2) {
  const y = Math.sin(toRad(lng2 - lng1)) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(toRad(lng2 - lng1));
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}
const DIRS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
export function compassDir(deg) {
  if (deg == null || isNaN(deg)) return '';
  return DIRS[Math.round(deg / 22.5) % 16];
}
export function fmtDist(m) {
  if (m == null) return '—';
  if (m < 1000) return `${Math.round(m)} m`;
  return `${(m / 1000).toFixed(m < 10000 ? 2 : 1)} km`;
}

/* ---------- Time ---------- */
export function fmtTime(ts) {
  if (!ts) return '—';
  return new Date(ts).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}
export function timeAgo(ts) {
  const s = Math.max(0, (Date.now() - ts) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return `${Math.floor(s / 86400)} d ago`;
}

/* ---------- Images ---------- */
export function downscaleFile(file, max = 1280, quality = 0.7) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.round(img.naturalWidth * scale);
      const h = Math.round(img.naturalHeight * scale);
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      c.getContext('2d').drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read that image'));
    };
    img.src = url;
  });
}

/** Capture the current frame of a <video> as a downscaled JPEG data URL. */
export function captureVideo(video, max = 1280, quality = 0.7) {
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  if (!vw || !vh) return null;
  const scale = Math.min(1, max / Math.max(vw, vh));
  const c = document.createElement('canvas');
  c.width = Math.round(vw * scale);
  c.height = Math.round(vh * scale);
  c.getContext('2d').drawImage(video, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', quality);
}

/* ---------- CSV ---------- */
export function toCSV(reports) {
  const cols = [
    'id', 'demo', 'created_at', 'type', 'size', 'priority_score', 'priority_level', 'status', 'crew',
    'lat', 'lng', 'gps_accuracy_m', 'location_source', 'heading_deg', 'marked_boxes', 'note',
    'assigned_at', 'cleared_at', 'items_removed', 'est_kg', 'closeout_note',
  ];
  const esc = (v) => {
    if (v == null) return '';
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const rows = reports.map((r) => [
    r.id, r.demo ? 'yes' : 'no', new Date(r.createdAt).toISOString(), TYPES[r.type]?.label, r.size,
    r.priority?.score, r.priority?.level, r.status, r.crew,
    r.lat?.toFixed(6), r.lng?.toFixed(6), r.accuracy != null ? Math.round(r.accuracy) : '', r.locSource,
    r.heading != null ? Math.round(r.heading) : '', r.boxes?.length || 0, r.note,
    r.assignedAt ? new Date(r.assignedAt).toISOString() : '',
    r.after?.at ? new Date(r.after.at).toISOString() : '',
    r.after?.items, r.after?.kg, r.after?.note,
  ].map(esc).join(','));
  return [cols.join(','), ...rows].join('\n');
}
export function download(filename, text, mime = 'text/csv') {
  const blob = new Blob([text], { type: mime });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/* ---------- Routing ---------- */
export function go(path) {
  window.location.hash = '#' + path;
}
