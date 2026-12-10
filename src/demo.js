import { priority, addMany } from './lib.js';

/** Draws a clearly-labelled placeholder scene. No real photos are used. */
function scene({ label, debris, wide = false, after = false, seed = 1 }) {
  const w = wide ? 960 : 800;
  const h = wide ? 540 : 600;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  let s = seed * 9301;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);

  // sky
  const sky = g.createLinearGradient(0, 0, 0, h * 0.35);
  sky.addColorStop(0, '#bfe3f0');
  sky.addColorStop(1, '#e8f6f7');
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h * 0.35);
  // water
  const water = g.createLinearGradient(0, h * 0.35, 0, h * 0.6);
  water.addColorStop(0, '#5fb3b3');
  water.addColorStop(1, '#3d9a9b');
  g.fillStyle = water;
  g.fillRect(0, h * 0.35, w, h * 0.25);
  // sand / mud flat
  const sand = g.createLinearGradient(0, h * 0.6, 0, h);
  sand.addColorStop(0, '#d9c39a');
  sand.addColorStop(1, '#c4a676');
  g.fillStyle = sand;
  g.fillRect(0, h * 0.6, w, h * 0.4);
  // mangrove bushes on horizon
  for (let i = 0; i < 14; i++) {
    g.fillStyle = i % 2 ? '#2f6b3f' : '#3f7f4c';
    g.beginPath();
    g.ellipse(rnd() * w, h * 0.36, 40 + rnd() * 60, 18 + rnd() * 22, 0, Math.PI, 0);
    g.fill();
  }
  // pneumatophores (mangrove roots) on the sand
  g.strokeStyle = '#6b5434';
  g.lineWidth = 3;
  for (let i = 0; i < 70; i++) {
    const x = rnd() * w;
    const y = h * 0.62 + rnd() * h * 0.36;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + (rnd() - 0.5) * 4, y - 10 - rnd() * 14);
    g.stroke();
  }
  // debris
  if (!after && debris) {
    const cx = w * 0.5, cy = h * 0.76;
    g.save();
    if (debris === 'net') {
      g.strokeStyle = '#2b6fd6';
      g.lineWidth = 2;
      for (let i = -6; i <= 6; i++) {
        g.beginPath(); g.moveTo(cx - 110, cy + i * 9); g.lineTo(cx + 110, cy + i * 9 + 18); g.stroke();
        g.beginPath(); g.moveTo(cx + i * 18, cy - 60); g.lineTo(cx + i * 18 + 10, cy + 60); g.stroke();
      }
    } else if (debris === 'trap') {
      g.strokeStyle = '#1d1d1d'; g.lineWidth = 3;
      g.beginPath(); g.ellipse(cx, cy, 100, 55, -0.15, 0, Math.PI * 2); g.stroke();
      for (let i = -5; i <= 5; i++) { g.beginPath(); g.moveTo(cx + i * 18, cy - 50); g.lineTo(cx + i * 18, cy + 50); g.stroke(); }
    } else if (debris === 'line') {
      g.strokeStyle = '#18a558'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(cx - 140, cy);
      for (let i = 0; i < 12; i++) g.quadraticCurveTo(cx - 120 + i * 24, cy + (i % 2 ? -40 : 40), cx - 110 + i * 24, cy);
      g.stroke();
    } else {
      g.fillStyle = '#e94f37';
      g.fillRect(cx - 40, cy - 25, 80, 50);
      g.fillStyle = '#f2f2f2';
      g.beginPath(); g.ellipse(cx + 70, cy + 10, 30, 14, 0.4, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  }
  // DEMO watermark
  g.fillStyle = 'rgba(255,255,255,0.78)';
  g.fillRect(0, 0, w, 58);
  g.fillStyle = '#b42318';
  g.font = 'bold 34px system-ui, sans-serif';
  g.fillText('DEMO', 18, 41);
  g.fillStyle = '#0b3b3a';
  g.font = '600 22px system-ui, sans-serif';
  g.fillText(label, 130, 38);
  g.font = '16px system-ui, sans-serif';
  g.fillStyle = 'rgba(11,59,58,0.8)';
  g.fillText('Generated placeholder image — not a real photo', 18, h - 16);
  return c.toDataURL('image/jpeg', 0.7);
}

const DAY = 86400000;

export async function seedDemo() {
  const now = Date.now();
  const items = [
    { type: 'net', size: 'large', lat: 24.1125, lng: 53.4285, status: 'open', ageH: 5, heading: 112,
      note: 'DEMO: ghost net tangled in roots at the channel edge.' },
    { type: 'trap', size: 'medium', lat: 24.0985, lng: 53.4615, status: 'assigned', ageH: 30, heading: 245, crew: 'DEMO crew A',
      note: 'DEMO: abandoned gargoor half-buried in mud.' },
    { type: 'line', size: 'small', lat: 24.0870, lng: 53.4420, status: 'open', ageH: 52, heading: 10,
      note: 'DEMO: monofilament line wrapped around pneumatophores.' },
    { type: 'plastic', size: 'medium', lat: 24.1210, lng: 53.4555, status: 'cleared', ageH: 80, heading: 300, crew: 'DEMO crew B',
      note: 'DEMO: plastic crates and bottles at the high-tide line.' },
    { type: 'other', size: 'small', lat: 24.0940, lng: 53.4750, status: 'open', ageH: 3, heading: null,
      note: 'DEMO: rope fragment, unclear origin.' },
  ];
  const labels = { net: 'Fishing net', trap: 'Gargoor (trap)', line: 'Fishing line', plastic: 'Plastic', other: 'Other' };
  const reports = items.map((it, i) => {
    const createdAt = now - it.ageH * 3600000;
    const r = {
      id: `DEMO-${i + 1}-${now.toString(36).slice(-4).toUpperCase()}`,
      demo: true,
      createdAt,
      type: it.type,
      size: it.size,
      note: it.note,
      lat: it.lat,
      lng: it.lng,
      accuracy: 8 + i * 3,
      locSource: 'demo',
      heading: it.heading,
      closeup: scene({ label: `${labels[it.type]} — close-up`, debris: it.type, seed: i + 1 }),
      landmark: scene({ label: 'Landmark view (wide)', debris: it.type, wide: true, seed: i + 11 }),
      boxes: [{ x: 0.33, y: 0.62, w: 0.34, h: 0.27 }],
      priority: priority(it.type, it.size),
      status: it.status,
      crew: it.crew || '',
      assignedAt: it.crew ? createdAt + 0.3 * DAY : null,
    };
    if (it.status === 'cleared') {
      r.after = {
        photo: scene({ label: `${labels[it.type]} — after removal`, debris: it.type, after: true, seed: i + 1 }),
        at: createdAt + 1.5 * DAY,
        items: 6,
        kg: 4.5,
        note: 'DEMO close-out — placeholder values, not a real clean-up.',
      };
    }
    return r;
  });
  await addMany(reports);
  return reports.length;
}
