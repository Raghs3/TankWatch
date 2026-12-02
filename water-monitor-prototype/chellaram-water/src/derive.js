// Turns raw state into display-ready values for the screens.
import { C } from './theme';
import { fmt, f1, clamp, PAT, PAT_SUM, mkPath, clock, dur, rnd, rates, today } from './data';

const ROOTS = ['dash', 'tanks', 'flow', 'pumps', 'alerts'];
const TITLES = { reports: 'Reports', more: 'More' };

export function derive(s, act, alarm) {
  const ACC = C.accent, MUTED = C.n700;
  const r = rates(s);
  const hourNow = Math.floor(s.simMin / 60) % 24;

  const dec = t => {
    const low = t.level < 30, full = t.level >= 95, rate = r[t.id], vol = t.level / 100 * t.cap;
    const eta = rate > 1 ? (t.cap * 0.95 - vol) / rate : rate < -1 ? (vol - t.cap * 0.3) / -rate : Infinity;
    return {
      ...t, pct: Math.round(t.level), pctFine: f1(t.level), fill: low ? alarm : ACC,
      depth: (t.level / 100 * t.hm).toFixed(2) + ' m', vol: fmt(vol), capS: fmt(t.cap), heightS: t.hm.toFixed(1) + ' m',
      status: low ? 'Low' : full ? 'Full' : 'Normal',
      tagColor: low ? alarm : C.a800, tagBorder: low ? alarm : 'transparent', tagBg: low ? 'transparent' : C.a100,
      pctColor: low ? alarm : C.text,
      rateS: (rate > 0 ? '+' : rate < 0 ? '−' : '') + fmt(Math.abs(rate)) + ' L/min',
      trend: rate > 1 ? 'Filling' : rate < -1 ? 'Draining' : 'Steady',
      etaLabel: rate > 1 ? 'Reaches 95% in' : rate < -1 ? 'Reaches 30% in' : 'Estimate',
      eta: eta <= 0 ? 'Now' : dur(eta),
      open: () => act.openTank(t.id),
    };
  };
  const tanksAll = s.tanks.map(dec);
  const T = tanksAll.find(t => t.id === s.selTank);
  const hist = Array.from({ length: 25 }, (_, i) => clamp(T.level + 9 * (Math.sin(i * 0.45 + T.seed) - Math.sin(24 * 0.45 + T.seed)), 1, 100));
  T.hist = mkPath(hist, 320, 120, { min: 0, max: 100, pad: 0 });
  const lowN = tanksAll.filter(t => t.level < 30).length;

  const totalN = s.depts.reduce((a, d) => a + d.today, 0);
  const cum = []; let acc = 0;
  for (let h = 0; h <= hourNow; h++) { acc += PAT[h]; cum.push(acc); }
  const spark = mkPath(cum.map(v => v / acc * totalN), 300, 56, { n: 25, min: 0, max: totalN * 1.6 });

  const sorted = s.depts.filter(d => d.id !== 'common').sort((a, b) => b.today - a.today);
  const top3 = sorted.slice(0, 3).map((d, i) => ({
    id: d.id, name: d.name, rank: i + 1, todayS: fmt(d.today), share: f1(d.today / totalN * 100) + '%',
    bar: (d.today / sorted[0].today * 100).toFixed(1) + '%', open: () => act.openDept(d.id),
  }));

  const fs = s.flowSeg;
  const val = d => (fs === 'live' ? d.flow : fs === 'today' ? d.today : fs === 'week' ? d.yest * 6 + d.today : d.yest * 29 + d.today);
  const maxV = Math.max(...s.depts.map(val));
  const deptsList = s.depts.map(d => ({
    id: d.id, name: d.name, meter: d.meter, leak: !!d.leak, bar: (val(d) / maxV * 100).toFixed(1) + '%',
    primary: fs === 'live' ? f1(d.flow) : fmt(val(d)), unit: fs === 'live' ? 'L/min' : 'litres',
    secondary: fs === 'live' ? fmt(d.today) + ' L today' : f1(d.flow) + ' L/min now',
    open: () => act.openDept(d.id),
  }));

  const Dr = s.depts.find(d => d.id === s.selDept), rn = rnd(Dr.meter.charCodeAt(5) * 7);
  let dVals, dChart;
  if (s.dSeg === 'today') {
    dVals = Array.from({ length: hourNow + 1 }, (_, h) => Dr.flow * PAT[h] / PAT[hourNow] * (h === hourNow ? 1 : 0.9 + rn() * 0.2));
    dChart = { title: 'Flow rate, today', unit: 'L/min', labels: ['12 AM', '6 AM', '12 PM', '6 PM', '12 AM'], ...mkPath(dVals, 320, 120, { n: 25, min: 0 }) };
  } else if (s.dSeg === 'week') {
    dVals = Array.from({ length: 7 }, () => Dr.yest * (0.88 + rn() * 0.2)); dVals[6] = Dr.today;
    dChart = { title: 'Daily usage, this week', unit: 'L', labels: ['−6 d', '−4 d', '−2 d', 'Today'], ...mkPath(dVals, 320, 120, { min: 0 }) };
  } else {
    dVals = Array.from({ length: 30 }, () => Dr.yest * (0.85 + rn() * 0.25)); dVals[29] = Dr.today;
    dChart = { title: 'Daily usage, last 30 days', unit: 'L', labels: ['−30 d', '−22 d', '−15 d', '−7 d', 'Today'], ...mkPath(dVals, 320, 120, { min: 0 }) };
  }
  const D = {
    ...Dr, flowS: f1(Dr.flow), todayS: fmt(Dr.today),
    delta: (Dr.today >= Dr.yest ? '+' : '−') + f1(Math.abs(Dr.today / Dr.yest - 1) * 100) + '%',
    summary: [
      ['Average flow today', f1(Dr.today / s.simMin) + ' L/min'],
      ['Peak flow today', f1(Dr.base * 1.62) + ' L/min'],
      ['Yesterday', fmt(Dr.yest) + ' L'],
      ['This month', fmt(Dr.yest * 29 + Dr.today) + ' L'],
    ],
  };

  const pumpsList = s.pumps.map(p => ({
    ...p, state: p.on ? 'Running' : 'Stopped', stateColor: p.on ? C.a700 : MUTED, atLabel: p.on ? 'Started' : 'Stopped',
    toggle: () => act.togglePump(p.id),
  }));
  const runningN = s.pumps.filter(p => p.on).length;

  const sevC = { high: alarm, info: ACC, ok: MUTED }, sevG = { high: '!', info: 'i', ok: '✓' };
  const decA = a => ({
    ...a, color: sevC[a.sev], glyph: sevG[a.sev],
    openLabel: a.target === 'pumps' ? 'View pumps' : a.target === 'tankDetail' ? 'View tank' : 'View flow',
    onAck: () => act.ack(a.id), onOpen: () => act.openAlert(a),
  });
  const alertsList = s.alerts.filter(a => s.alertSeg === 'all' || a.type === s.alertSeg).map(decA);
  const badge = s.alerts.filter(a => !a.ack).length;
  const topA = s.alerts.find(a => !a.ack && a.sev === 'high');

  let rep;
  if (s.rSeg === 'daily') {
    const full = totalN / (cum[cum.length - 1] / PAT_SUM);
    const vals = PAT.map(p => p / PAT_SUM * full), mx = Math.max(...vals);
    rep = {
      daily: true, label: 'Today so far', total: fmt(totalN), sub: 'Projected ' + fmt(full) + ' L by midnight · ↑ 12.5% vs yesterday',
      labels: ['12 AM', '6 AM', '12 PM', '6 PM', '11 PM'],
      bars: vals.map((v, h) => ({ h: (v / mx * 100).toFixed(1) + '%', metered: h <= hourNow })),
    };
  } else {
    const n = s.rSeg === 'weekly' ? 7 : 30, rr = rnd(n * 13), base = totalN * 1.05;
    const vals = Array.from({ length: n }, () => base * (0.86 + rr() * 0.24)), mx = Math.max(...vals), sum = vals.reduce((a, b) => a + b, 0);
    rep = {
      daily: false, label: n === 7 ? 'Last 7 days' : 'Last 30 days', total: fmt(sum), sub: 'Daily average ' + fmt(sum / n) + ' L',
      labels: n === 7 ? ['−6 d', '−4 d', '−2 d', 'Today'] : ['−30 d', '−22 d', '−15 d', '−7 d', 'Today'],
      bars: vals.map(v => ({ h: (v / mx * 100).toFixed(1) + '%', metered: true })),
    };
  }

  const notifList = [
    ['low', 'Tank low level', 'Below 30% in any tank'],
    ['leak', 'Leak detection', 'Unusual flow when a department is closed'],
    ['pump', 'Pump events', 'Every automatic start and stop'],
  ].map(([k, label, sub]) => ({ k, label, sub, on: s.notif[k] }));

  const isRoot = ROOTS.includes(s.screen);
  return {
    isRoot, title: s.screen === 'tankDetail' ? T.name : s.screen === 'deptDetail' ? D.name : TITLES[s.screen],
    activeTab: s.screen === 'tankDetail' ? 'tanks' : s.screen === 'deptDetail' ? 'flow' : s.screen,
    alarm, clock: clock(s.simMin), dateStr: today(), badge,
    total: fmt(totalN), totalFlow: f1(r.use), spark,
    tanksAll, tanksFiltered: tanksAll.filter(t => s.tankSeg === 'all' || t.type === s.tankSeg), T,
    okTanks: (4 - lowN) + '/4', lowLabel: lowN ? lowN + ' low' : 'All normal', lowColor: lowN ? alarm : MUTED,
    runningN, pumpsList,
    pumpHeadline: runningN ? runningN + (runningN === 1 ? ' pump running' : ' pumps running') + ' · ' + fmt(r.pin) + ' L/min' : 'All pumps idle',
    auto: s.auto, autoShort: s.auto ? 'Auto mode' : 'Manual',
    autoLabel: s.auto ? 'Auto mode — controlled by overhead tank level' : 'Manual control',
    autoHelp: s.auto ? 'Main pumps start below 70% and stop at 95% in the overhead tank.' : 'Manual — start and stop each pump below.',
    top3, deptsList, D, dChart, alertsList, topAlert: topA ? decA(topA) : null, rep, notifList,
    uid: s.uid || 'FAC-0142',
  };
}
