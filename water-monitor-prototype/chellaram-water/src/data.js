// Sample data, helpers and the live simulation.
// To connect real sensors, replace `tick()` with values from your API / MQTT feed.

export const fmt = n => {
  const x = Math.round(n), s = String(Math.abs(x));
  const out = s.length <= 3 ? s : s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + s.slice(-3);
  return (x < 0 ? '-' : '') + out; // Indian grouping: 1,25,750
};
export const f1 = n => (Math.round(n * 10) / 10).toFixed(1);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const pat = h => 0.35 + 0.65 * (Math.exp(-Math.pow((h - 10) / 3, 2)) + 0.7 * Math.exp(-Math.pow((h - 19) / 2.5, 2)));
export const PAT = Array.from({ length: 24 }, (_, h) => pat(h));
export const PAT_SUM = PAT.reduce((a, b) => a + b, 0);

export function rnd(seed) {
  let s = seed;
  return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
}

export function mkPath(vals, w, h, o = {}) {
  const n = o.n || vals.length;
  const mn = o.min != null ? o.min : Math.min(...vals) * 0.9;
  const mx = o.max != null ? o.max : Math.max(...vals) * 1.05;
  const r = (mx - mn) || 1, pad = o.pad != null ? o.pad : 2;
  const pts = vals.map((v, i) => [i / (n - 1) * w, h - pad - (v - mn) / r * (h - 2 * pad)]);
  const line = 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L');
  return { line, area: line + ' L' + pts[pts.length - 1][0].toFixed(1) + ' ' + h + ' L0 ' + h + ' Z' };
}

export const clock = m => {
  const t = Math.floor(m) % 1440; let h = Math.floor(t / 60); const mi = t % 60;
  const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12;
  return String(h).padStart(2, '0') + ':' + String(mi).padStart(2, '0') + ' ' + ap;
};
export const dur = min => {
  if (!isFinite(min) || min > 2880) return '—';
  if (min < 60) return Math.max(1, Math.round(min)) + ' min';
  return Math.floor(min / 60) + ' h ' + Math.round(min % 60) + ' m';
};
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const today = () => { const d = new Date(); return String(d.getDate()).padStart(2, '0') + ' ' + MONTHS[d.getMonth()]; };

export const TANKS = [
  { id: 'ug1', name: 'Underground Tank 1', short: 'UG-1', type: 'ug', level: 68, cap: 100000, hm: 5, sensor: 'US-01', seed: 1, feeds: 'Main Pump 1' },
  { id: 'ug2', name: 'Underground Tank 2', short: 'UG-2', type: 'ug', level: 42, cap: 100000, hm: 5, sensor: 'US-02', seed: 2.4, feeds: 'Main Pump 2' },
  { id: 'ug3', name: 'Underground Tank 3', short: 'UG-3', type: 'ug', level: 25, cap: 80000, hm: 5, sensor: 'US-03', seed: 4.1, feeds: 'Backup Pump' },
  { id: 'oh', name: 'Overhead Tank', short: 'OHT', type: 'oh', level: 85, cap: 50000, hm: 5, sensor: 'RD-01', seed: 5.3, feeds: 'All departments' },
];
export const DEPTS = [
  { id: 'icu', name: 'ICU', full: 'Intensive Care Unit', base: 12.4, today: 12450, yest: 11200, meter: 'FM-101' },
  { id: 'ot', name: 'Operation Theatre', full: 'Operation Theatre complex', base: 8.6, today: 9250, yest: 8100, meter: 'FM-102' },
  { id: 'opd', name: 'OPD', full: 'Outpatient Department', base: 6.2, today: 7850, yest: 6900, meter: 'FM-103', leak: true },
  { id: 'lab', name: 'Laboratory', full: 'Pathology & Laboratory', base: 4.1, today: 5450, yest: 5100, meter: 'FM-104' },
  { id: 'laundry', name: 'Laundry', full: 'Central Laundry', base: 18.9, today: 22650, yest: 20300, meter: 'FM-105' },
  { id: 'kitchen', name: 'Kitchen', full: 'Main Kitchen & Canteen', base: 10.3, today: 11800, yest: 10600, meter: 'FM-106' },
  { id: 'dialysis', name: 'Dialysis', full: 'Dialysis Unit', base: 7.8, today: 8900, yest: 7700, meter: 'FM-107' },
  { id: 'wards', name: 'General Wards', full: 'General Wards, floors 1–4', base: 15.2, today: 17400, yest: 15600, meter: 'FM-108' },
  { id: 'common', name: 'Common & Utilities', full: 'Lobbies, washrooms, gardens', base: 24.5, today: 30000, yest: 27000, meter: 'FM-109' },
];
export const PUMPS = [
  { id: 'p1', name: 'Main Pump 1', main: true, on: true, at: '07:15 AM', route: 'UG-1 → Overhead' },
  { id: 'p2', name: 'Main Pump 2', main: true, on: true, at: '08:30 AM', route: 'UG-2 → Overhead' },
  { id: 'bk', name: 'Backup Pump', main: false, on: false, at: '09:20 AM', route: 'UG-3 → Overhead' },
];
export const ALERTS = [
  { id: 1, type: 'tank', sev: 'high', title: 'Underground Tank 3 low', body: 'Level at 25% — below the 30% threshold. Check municipal inlet.', time: '09:30 AM', day: 'Today', ack: false, target: 'tankDetail', sel: 'ug3' },
  { id: 2, type: 'flow', sev: 'info', title: 'High consumption — Laundry', body: '22,650 L today, 11.6% above yesterday.', time: '09:15 AM', day: 'Today', ack: false, target: 'deptDetail', sel: 'laundry' },
  { id: 3, type: 'pump', sev: 'ok', title: 'Main Pump 1 started', body: 'Started automatically — overhead tank below 70%.', time: '07:15 AM', day: 'Today', ack: true, target: 'pumps' },
  { id: 4, type: 'flow', sev: 'high', title: 'Possible leak — OPD', body: 'Night flow of 2.1 L/min between 01:00 and 04:00 while OPD was closed.', time: '11:20 PM', day: 'Yesterday', ack: false, target: 'deptDetail', sel: 'opd' },
];

export const initialState = () => ({
  screen: 'login', stack: [],
  tankSeg: 'all', flowSeg: 'live', alertSeg: 'all', rSeg: 'daily', dSeg: 'today',
  tanks: TANKS.map(t => ({ ...t })),
  depts: DEPTS.map(d => ({ ...d, flow: d.base })),
  pumps: PUMPS.map(p => ({ ...p })),
  alerts: ALERTS.map(a => ({ ...a })),
  auto: true, selTank: 'ug1', selDept: 'icu', simMin: 630,
  dialog: false, toast: null, uid: '',
  notif: { low: true, leak: true, pump: false },
});

export function rates(s) {
  const on = id => (s.pumps.find(p => p.id === id).on ? 150 : 0);
  const use = s.depts.reduce((a, d) => a + d.flow, 0);
  const pin = on('p1') + on('p2') + on('bk');
  return { use, pin, ug1: -on('p1'), ug2: -on('p2'), ug3: 40 - on('bk'), oh: pin - use };
}

// One simulation step = 30 s of hospital time (runs every 2 s → 15x speed).
export function tick(s) {
  const dt = 0.5;
  const depts = s.depts.map(d => {
    const f = clamp(d.flow * (1 + (Math.random() - 0.5) * 0.08), d.base * 0.85, d.base * 1.15);
    return { ...d, flow: f, today: d.today + f * dt };
  });
  const r = rates({ ...s, depts });
  const tanks = s.tanks.map(t => ({ ...t, level: clamp(t.level + r[t.id] * dt / t.cap * 100, 0, 100) }));
  let pumps = s.pumps, alerts = s.alerts;
  const now = clock(s.simMin + dt);
  if (s.auto) {
    const oh = tanks.find(t => t.id === 'oh').level;
    const mainsOn = pumps.some(p => p.main && p.on);
    if (oh >= 95 && mainsOn) {
      pumps = pumps.map(p => (p.main ? { ...p, on: false, at: now } : p));
      alerts = [{ id: Date.now(), type: 'pump', sev: 'ok', title: 'Main pumps stopped', body: 'Overhead tank reached 95% — both main pumps stopped automatically.', time: now, day: 'Today', ack: false, target: 'pumps' }, ...alerts];
    } else if (oh <= 70 && !mainsOn) {
      pumps = pumps.map(p => (p.main ? { ...p, on: true, at: now } : p));
      alerts = [{ id: Date.now(), type: 'pump', sev: 'ok', title: 'Main pumps started', body: 'Overhead tank below 70% — both main pumps started automatically.', time: now, day: 'Today', ack: false, target: 'pumps' }, ...alerts];
    }
  }
  return { ...s, depts, tanks, pumps, alerts, simMin: s.simMin + dt };
}
