import React, { useState } from 'react';
import { View, Text, Pressable, TextInput, ScrollView, KeyboardAvoidingView, Platform, Image } from 'react-native';
import { HOSPITAL } from './config/hospital';
import { C, F } from './theme';
import { S, Blueprint, Btn, Icon, Tag, Toggle, TankGauge, LineChart, Axis, Seg, DashLine } from './ui';

const Cell = ({ label, value, sub, subColor, onPress, first }) => (
  <Pressable onPress={onPress} style={({ pressed }) => [{ flex: 1, padding: 12, gap: 2, borderLeftWidth: first ? 0 : 1, borderLeftColor: C.divider }, pressed && { backgroundColor: C.a100 }]}>
    <Text style={S.small}>{label}</Text>
    <Text style={[S.num, { fontSize: 26 }]}>{value}</Text>
    {sub ? <Text style={[S.small, { color: subColor || C.n700 }]}>{sub}</Text> : null}
  </Pressable>
);
const StatCell = ({ label, value, first, top }) => (
  <View style={{ flex: 1, padding: 12, gap: 2, borderLeftWidth: first ? 0 : 1, borderTopWidth: top ? 1 : 0, borderColor: C.divider }}>
    <Text style={S.small}>{label}</Text>
    <Text style={[S.num, { fontSize: 22 }]}>{value}</Text>
  </View>
);
const SectionHead = ({ title, action, onPress }) => (
  <View style={S.between}>
    <Text style={S.h4}>{title}</Text>
    {action ? <Btn variant="ghost" label={action} onPress={onPress} /> : null}
  </View>
);
const KV = ({ k, v }) => (
  <View style={[S.rowLine, S.between, { paddingVertical: 10 }]}>
    <Text style={[S.body, { fontSize: 14, color: C.n700 }]}>{k}</Text>
    <Text style={[S.body, { fontSize: 14 }]}>{v}</Text>
  </View>
);
const Glyph = ({ color, glyph }) => (
  <View style={{ width: 28, height: 28, borderWidth: 1, borderColor: color, alignItems: 'center', justifyContent: 'center' }}>
    <Text style={{ fontFamily: F.head, fontSize: 15, color }}>{glyph}</Text>
  </View>
);
const Bar = ({ pct, h = 4 }) => (
  <View style={{ height: h, backgroundColor: C.n200 }}>
    <View style={{ height: '100%', width: pct, backgroundColor: C.accent }} />
  </View>
);
const Chevron = () => <Icon name="chevron" size={16} color={C.n600} />;

function Field({ label, ...props }) {
  const [focus, setFocus] = useState(false);
  return (
    <View style={{ gap: 5 }}>
      <Text style={{ fontFamily: F.body, fontSize: 12, color: 'rgba(29,31,32,0.7)' }}>{label}</Text>
      <TextInput
        {...props}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        placeholderTextColor={C.n500}
        style={{ minHeight: 46, paddingHorizontal: 10, fontFamily: F.body, fontSize: 16, color: C.text, backgroundColor: C.surface, borderWidth: 1, borderColor: focus ? C.accent : C.divider }}
      />
    </View>
  );
}

export function Login({ a, alarm }) {
  const [uid, setUid] = useState('');
  const [pwd, setPwd] = useState('');
  const [err, setErr] = useState(false);
  const submit = () => { if (!uid.trim() || !pwd) { setErr(true); return; } a.login(uid.trim()); };
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 24, paddingTop: 36, gap: 24 }} keyboardShouldPersistTaps="handled">
        <Image
          source={require('../assets/logo-cdh.png')}
          style={{ width: 300, height: Math.round(300 * 756 / 2956), alignSelf: 'flex-start' }}
          resizeMode="contain"
          accessibilityLabel={`${HOSPITAL.name} - ${HOSPITAL.tagline}`}
        />
        <View style={{ flexDirection: 'row', borderTopWidth: 1, borderBottomWidth: 1, borderColor: C.divider }}>
          {[['04', 'Tanks'], ['09', 'Meters'], ['03', 'Pumps'], ['24/7', 'Live']].map(([n, l], i) => (
            <View key={l} style={{ flex: 1, paddingVertical: 12, paddingLeft: i ? 12 : 0, borderLeftWidth: i ? 1 : 0, borderColor: C.divider }}>
              <Text style={[S.num, { fontSize: 22 }]}>{n}</Text>
              <Text style={S.small}>{l}</Text>
            </View>
          ))}
        </View>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, minHeight: 120 }}>
          <Icon name="tank" size={56} color={C.a700} />
          <Text style={[S.h1, { fontSize: 34, lineHeight: 36, textAlign: 'center' }]}>Chellaram Aqua</Text>
          <Text style={[S.body, { fontSize: 14, color: C.n700, textAlign: 'center' }]}>Water tank and flow monitoring</Text>
        </View>
        <View style={{ gap: 14 }}>
          <Field label="Staff ID" placeholder="e.g. FAC-0142" autoCapitalize="characters" value={uid} onChangeText={t => { setUid(t); setErr(false); }} />
          <Field label="Password" placeholder="••••••••" secureTextEntry value={pwd} onChangeText={t => { setPwd(t); setErr(false); }} onSubmitEditing={submit} />
          {err ? <Text style={[S.body, { fontSize: 13, color: alarm }]}>Enter your staff ID and password.</Text> : null}
          <Btn variant="primary" label="Log in" onPress={submit} style={{ minHeight: 50, marginTop: 4 }} textStyle={{ fontSize: 17 }} />
          <Text style={[S.muted, { textAlign: 'center' }]}>Access is issued by the facilities office.</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export function Dash({ d, a }) {
  return (
    <View style={S.screen}>
      <Blueprint style={{ padding: 16, paddingBottom: 10, gap: 4 }}>
        <View style={S.between}>
          <Text style={S.kicker}>Consumed today</Text>
          <View style={[S.row, { gap: 6 }]}>
            <View style={{ width: 6, height: 6, backgroundColor: C.accent }} />
            <Text style={S.small}>Live · {d.dateStr}</Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
          <Text style={[S.num, { fontSize: 48, lineHeight: 54 }]}>{d.total}</Text>
          <Text style={[S.num, { fontSize: 22 }]}>L</Text>
        </View>
        <Text style={S.muted}>↑ 12.5% vs yesterday · {d.totalFlow} L/min now</Text>
        <View style={{ marginTop: 6 }}>
          <LineChart line={d.spark.line} area={d.spark.area} height={56} vbW={300} vbH={56} guides={[]} border={false} />
        </View>
        <Axis labels={['12 AM', '6 AM', '12 PM', '6 PM', '12 AM']} />
      </Blueprint>

      <View style={{ flexDirection: 'row', borderWidth: 1, borderColor: C.divider }}>
        <Cell first label="Tanks normal" value={d.okTanks} sub={d.lowLabel} subColor={d.lowColor} onPress={() => a.nav('tanks')} />
        <Cell label="Flow meters" value="9" sub="All reporting" onPress={() => a.nav('flow')} />
        <Cell label="Pumps running" value={d.runningN + '/3'} sub={d.autoShort} onPress={() => a.nav('pumps')} />
      </View>

      <View style={{ gap: 10 }}>
        <SectionHead title="Tank levels" action="All tanks" onPress={() => a.nav('tanks')} />
        <View style={{ flexDirection: 'row', borderWidth: 1, borderColor: C.divider }}>
          {d.tanksAll.map((t, i) => (
            <Pressable key={t.id} onPress={t.open} style={({ pressed }) => [{ flex: 1, padding: 10, paddingTop: 12, gap: 8, borderLeftWidth: i ? 1 : 0, borderLeftColor: C.divider }, pressed && { backgroundColor: C.a100 }]}>
              <Text style={S.small}>{t.short}</Text>
              <TankGauge level={t.level} fill={t.fill} height={78} />
              <Text style={[S.num, { fontSize: 22, color: t.pctColor }]}>{t.pct}%</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <Blueprint onPress={() => a.nav('pumps')} style={[S.row, { padding: 14, gap: 14 }]}>
        <Icon name="pump" size={26} color={C.accent} />
        <View style={{ flex: 1, gap: 1 }}>
          <Text style={[S.num, { fontSize: 18 }]}>{d.pumpHeadline}</Text>
          <Text style={[S.muted, { fontSize: 12 }]}>{d.autoLabel}</Text>
        </View>
        <View style={[S.row, { gap: 4 }]}>
          {d.pumpsList.map(p => <View key={p.id} style={{ width: 10, height: 10, borderWidth: 1, borderColor: C.accent, backgroundColor: p.on ? C.accent : 'transparent' }} />)}
        </View>
      </Blueprint>

      <View style={{ gap: 10 }}>
        <SectionHead title="Top consumers today" action="All departments" onPress={() => a.nav('flow')} />
        <View>
          {d.top3.map(x => (
            <Pressable key={x.id} onPress={x.open} style={({ pressed }) => [S.rowLine, { paddingVertical: 10, gap: 6 }, pressed && { backgroundColor: C.a100 }]}>
              <View style={S.between}>
                <Text style={S.body}>{x.name}</Text>
                <Text style={[S.body, { fontSize: 14 }]}>{x.todayS} L <Text style={S.small}>· {x.share}</Text></Text>
              </View>
              <Bar pct={x.bar} />
            </Pressable>
          ))}
        </View>
      </View>

      {d.topAlert ? (
        <Blueprint onPress={d.topAlert.onOpen} style={{ flexDirection: 'row', padding: 14, gap: 12, alignItems: 'flex-start' }}>
          <Glyph color={d.topAlert.color} glyph={d.topAlert.glyph} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={S.medium}>{d.topAlert.title}</Text>
            <Text style={S.muted}>{d.topAlert.body}</Text>
            <Text style={S.small}>{d.topAlert.time} · {d.topAlert.day}</Text>
          </View>
        </Blueprint>
      ) : null}
    </View>
  );
}

export function Tanks({ d, a, s }) {
  return (
    <View style={[S.screen, { gap: 18 }]}>
      <Text style={S.h3}>Tanks</Text>
      <Seg options={[['all', 'All'], ['ug', 'Underground'], ['oh', 'Overhead']]} value={s.tankSeg} onChange={v => a.set({ tankSeg: v })} />
      {d.tanksFiltered.map(t => (
        <Blueprint key={t.id} onPress={t.open} style={{ flexDirection: 'row', padding: 14, gap: 16 }}>
          <TankGauge level={t.level} fill={t.fill} width={54} height={96} />
          <View style={{ flex: 1, gap: 4 }}>
            <View style={[S.between, { gap: 8 }]}>
              <Text style={[S.medium, { flexShrink: 1 }]}>{t.name}</Text>
              <Tag label={t.status} color={t.tagColor} bg={t.tagBg} border={t.tagBorder} />
            </View>
            <Text style={[S.num, { fontSize: 34, lineHeight: 38, color: t.pctColor }]}>{t.pct}%</Text>
            <View style={{ flexDirection: 'row', gap: 6, marginTop: 'auto' }}>
              {[['Depth', t.depth], ['Volume', t.vol + ' L'], [t.trend, t.rateS]].map(([k, v]) => (
                <View key={k} style={{ flex: 1 }}>
                  <Text style={[S.small, { fontSize: 12 }]}>{k}</Text>
                  <Text style={{ fontFamily: F.medium, fontSize: 12, color: C.text }}>{v}</Text>
                </View>
              ))}
            </View>
          </View>
        </Blueprint>
      ))}
      <View style={[S.row, { gap: 14, paddingVertical: 14, borderTopWidth: 1, borderTopColor: C.divider }]}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[S.num, { fontSize: 18 }]}>Auto pump control</Text>
          <Text style={S.muted}>Main pumps start below 70% and stop at 95% in the overhead tank.</Text>
        </View>
        <Toggle on={d.auto} onPress={a.toggleAuto} />
      </View>
    </View>
  );
}

export function TankDetail({ d }) {
  const T = d.T;
  return (
    <View style={[S.screen, { gap: 22 }]}>
      <View style={{ flexDirection: 'row', gap: 20 }}>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <View style={{ height: 200, justifyContent: 'space-between', alignItems: 'flex-end' }}>
            {['100', '75', '50', '25', '0'].map(l => <Text key={l} style={{ fontFamily: F.body, fontSize: 10, color: C.n700 }}>{l}</Text>)}
          </View>
          <Blueprint style={{ width: 96, height: 200 }}>
            <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden' }}>
              <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: `${T.level}%`, backgroundColor: T.fill }} />
            </View>
            {['25%', '50%', '75%'].map(p => <View key={p} style={{ position: 'absolute', left: 0, width: 8, top: p, height: 1, backgroundColor: C.n600 }} />)}
            <DashLine bottom="30%" color={C.text} />
            <DashLine top="5%" color={C.text} />
          </Blueprint>
        </View>
        <View style={{ flex: 1, gap: 6 }}>
          <View style={{ alignSelf: 'flex-start' }}><Tag label={T.status} color={T.tagColor} bg={T.tagBg} border={T.tagBorder} /></View>
          <Text style={[S.num, { fontSize: 60, lineHeight: 64, color: T.pctColor }]}>{T.pctFine}%</Text>
          <Text style={S.muted}>{T.vol} of {T.capS} L</Text>
          <View style={{ marginTop: 'auto', gap: 2 }}>
            <Text style={[S.small, { fontSize: 12 }]}>– – Auto-stop 95%</Text>
            <Text style={[S.small, { fontSize: 12 }]}>– – Low alarm 30%</Text>
          </View>
        </View>
      </View>
      <View style={{ borderWidth: 1, borderColor: C.divider }}>
        <View style={{ flexDirection: 'row' }}>
          <StatCell first label="Water depth" value={T.depth} />
          <StatCell label={T.trend} value={T.rateS} />
        </View>
        <View style={{ flexDirection: 'row' }}>
          <StatCell first top label={T.etaLabel} value={T.eta} />
          <StatCell top label="Sensor" value={T.sensor} />
        </View>
      </View>
      <View style={{ gap: 8 }}>
        <View style={S.between}><Text style={S.h4}>Level, last 24 h</Text><Text style={S.small}>%</Text></View>
        <LineChart line={T.hist.line} area={T.hist.area} guides={[30, 60]} threshold={84} />
        <Axis labels={['−24 h', '−18 h', '−12 h', '−6 h', 'Now']} />
      </View>
      <View>
        <KV k="Feeds" v={T.feeds} />
        <KV k="Tank height" v={T.heightS} />
        <KV k="Last reading" v={d.clock + ' · 2 s ago'} />
      </View>
    </View>
  );
}

export function Flow({ d, a, s }) {
  return (
    <View style={[S.screen, { gap: 16 }]}>
      <View style={[S.between, { alignItems: 'baseline' }]}>
        <Text style={S.h3}>Department flow</Text>
        <Text style={S.muted}>{d.totalFlow} L/min</Text>
      </View>
      <Seg options={[['live', 'Live'], ['today', 'Today'], ['week', 'Week'], ['month', 'Month']]} value={s.flowSeg} onChange={v => a.set({ flowSeg: v })} />
      <View style={{ borderTopWidth: 1, borderTopColor: C.divider }}>
        {d.deptsList.map(x => (
          <Pressable key={x.id} onPress={x.open} style={({ pressed }) => [S.rowLine, S.row, { paddingVertical: 12, gap: 12, minHeight: 60 }, pressed && { backgroundColor: C.a100 }]}>
            <View style={{ flex: 1, gap: 6 }}>
              <View style={[S.row, { gap: 8 }]}>
                <Text style={S.medium}>{x.name}</Text>
                {x.leak ? <Tag label="Check" color={d.alarm} border={d.alarm} /> : null}
              </View>
              <Bar pct={x.bar} h={3} />
              <Text style={[S.small, { fontSize: 11.5 }]}>{x.meter} · {x.secondary}</Text>
            </View>
            <View style={{ minWidth: 92, alignItems: 'flex-end' }}>
              <Text style={[S.num, { fontSize: 22 }]}>{x.primary}</Text>
              <Text style={S.small}>{x.unit}</Text>
            </View>
            <Chevron />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export function DeptDetail({ d, a, s }) {
  const D = d.D;
  return (
    <View style={S.screen}>
      <View style={{ gap: 2 }}>
        <Text style={S.kicker}>{D.meter} · Pipe flow meter</Text>
        <Text style={[S.body, { fontSize: 14, color: C.n700 }]}>{D.full}</Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 16 }}>
        <Blueprint style={{ flex: 1, padding: 14, gap: 2 }}>
          <Text style={S.small}>Live flow</Text>
          <Text style={[S.num, { fontSize: 34, lineHeight: 38 }]}>{D.flowS}</Text>
          <Text style={[S.small, { fontSize: 12 }]}>L/min</Text>
        </Blueprint>
        <Blueprint style={{ flex: 1, padding: 14, gap: 2 }}>
          <Text style={S.small}>Used today</Text>
          <Text style={[S.num, { fontSize: 34, lineHeight: 38 }]}>{D.todayS}</Text>
          <Text style={[S.small, { fontSize: 12 }]}>L · {D.delta} vs yesterday</Text>
        </Blueprint>
      </View>
      <Seg options={[['today', 'Today'], ['week', 'Week'], ['month', 'Month']]} value={s.dSeg} onChange={v => a.set({ dSeg: v })} />
      <View style={{ gap: 8 }}>
        <View style={S.between}><Text style={S.h4}>{d.dChart.title}</Text><Text style={S.small}>{d.dChart.unit}</Text></View>
        <LineChart line={d.dChart.line} area={d.dChart.area} height={140} />
        <Axis labels={d.dChart.labels} />
      </View>
      <View>{D.summary.map(([k, v]) => <KV key={k} k={k} v={v} />)}</View>
    </View>
  );
}

export function Pumps({ d, a }) {
  return (
    <View style={S.screen}>
      <Text style={S.h3}>Pumps</Text>
      <View style={{ flexDirection: 'row', borderWidth: 1, borderColor: C.divider }}>
        <StatCell first label="Total" value="3" />
        <StatCell label="Running" value={String(d.runningN)} />
        <StatCell label="Stopped" value={String(3 - d.runningN)} />
      </View>
      <Blueprint style={[S.row, { padding: 14, gap: 14 }]}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[S.num, { fontSize: 19 }]}>Auto mode</Text>
          <Text style={S.muted}>{d.autoHelp}</Text>
        </View>
        <Toggle on={d.auto} onPress={a.toggleAuto} />
      </Blueprint>
      <View style={{ borderTopWidth: 1, borderTopColor: C.divider }}>
        {d.pumpsList.map(p => (
          <View key={p.id} style={[S.rowLine, S.row, { paddingVertical: 14, gap: 12 }]}>
            <View style={{ width: 10, height: 10, borderWidth: 1, borderColor: C.accent, backgroundColor: p.on ? C.accent : 'transparent' }} />
            <View style={{ flex: 1, gap: 2 }}>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
                <Text style={S.medium}>{p.name}</Text>
                <Text style={{ fontFamily: F.body, fontSize: 12, color: p.stateColor }}>{p.state}</Text>
              </View>
              <Text style={[S.small, { fontSize: 12 }]}>{p.route} · {p.atLabel} {p.at}</Text>
            </View>
            <Pressable
              onPress={p.toggle}
              disabled={d.auto}
              style={({ pressed }) => ({
                width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderWidth: 1,
                borderColor: p.on ? C.accent : C.divider,
                backgroundColor: p.on ? (pressed ? C.a700 : C.accent) : pressed ? 'rgba(29,31,32,0.1)' : 'transparent',
                opacity: d.auto ? 0.45 : 1,
              })}
            >
              <Icon name="power" size={20} color={p.on ? C.bg : C.a700} />
            </Pressable>
          </View>
        ))}
      </View>
      {d.auto ? <Text style={[S.muted, { fontSize: 12.5 }]}>Manual start/stop is locked while auto mode is on.</Text> : null}
    </View>
  );
}

export function Alerts({ d, a, s }) {
  return (
    <View style={[S.screen, { gap: 16 }]}>
      <View style={[S.between, { alignItems: 'baseline' }]}>
        <Text style={S.h3}>Alerts</Text>
        <Text style={S.muted}>{d.badge} open</Text>
      </View>
      <Seg options={[['all', 'All'], ['tank', 'Tank'], ['pump', 'Pump'], ['flow', 'Flow']]} value={s.alertSeg} onChange={v => a.set({ alertSeg: v })} />
      <View style={{ borderTopWidth: 1, borderTopColor: C.divider }}>
        {d.alertsList.length === 0 ? <Text style={[S.muted, { paddingVertical: 16 }]}>No alerts in this category.</Text> : null}
        {d.alertsList.map(x => (
          <View key={x.id} style={[S.rowLine, { flexDirection: 'row', gap: 12, paddingVertical: 14, opacity: x.ack ? 0.7 : 1 }]}>
            <Glyph color={x.color} glyph={x.glyph} />
            <View style={{ flex: 1, gap: 3 }}>
              <View style={[S.between, { alignItems: 'flex-start', gap: 8 }]}>
                <Text style={[S.medium, { flexShrink: 1 }]}>{x.title}</Text>
                <Text style={S.small}>{x.time}</Text>
              </View>
              <Text style={S.muted}>{x.body}</Text>
              <View style={[S.row, { gap: 8, marginTop: 6 }]}>
                {x.ack
                  ? <Text style={[S.small, { fontSize: 12 }]}>Acknowledged · {x.day}</Text>
                  : <Btn label="Acknowledge" onPress={x.onAck} style={{ minHeight: 34 }} />}
                {x.target ? <Btn variant="ghost" label={x.openLabel} onPress={x.onOpen} style={{ minHeight: 34 }} /> : null}
              </View>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

export function Reports({ d, a, s }) {
  const rep = d.rep;
  return (
    <View style={S.screen}>
      <Seg options={[['daily', 'Daily'], ['weekly', 'Weekly'], ['monthly', 'Monthly']]} value={s.rSeg} onChange={v => a.set({ rSeg: v })} />
      <View style={{ gap: 2 }}>
        <Text style={S.kicker}>{rep.label}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
          <Text style={[S.num, { fontSize: 46, lineHeight: 52 }]}>{rep.total}</Text>
          <Text style={[S.num, { fontSize: 20 }]}>L</Text>
        </View>
        <Text style={S.muted}>{rep.sub}</Text>
      </View>
      <View style={{ gap: 6 }}>
        <View style={{ height: 150, flexDirection: 'row', alignItems: 'flex-end', gap: 2, borderBottomWidth: 1, borderBottomColor: C.divider }}>
          {rep.bars.map((b, i) => (
            <View key={i} style={{ flex: 1, height: b.h, backgroundColor: b.metered ? C.accent : 'transparent', borderWidth: 1, borderBottomWidth: 0, borderColor: C.accent, borderStyle: b.metered ? 'solid' : 'dashed' }} />
          ))}
        </View>
        <Axis labels={rep.labels} />
        {rep.daily ? (
          <View style={[S.row, { gap: 14 }]}>
            <View style={[S.row, { gap: 5 }]}><View style={{ width: 9, height: 9, backgroundColor: C.accent }} /><Text style={S.small}>Metered</Text></View>
            <View style={[S.row, { gap: 5 }]}><View style={{ width: 9, height: 9, borderWidth: 1, borderStyle: 'dashed', borderColor: C.accent }} /><Text style={S.small}>Projected</Text></View>
          </View>
        ) : null}
      </View>
      <View style={{ gap: 8 }}>
        <Text style={S.h4}>Top departments</Text>
        <View style={{ borderTopWidth: 1, borderTopColor: C.divider }}>
          {d.top3.map(x => (
            <View key={x.id} style={[S.rowLine, { flexDirection: 'row', alignItems: 'baseline', gap: 10, paddingVertical: 10 }]}>
              <Text style={[S.num, { width: 16, color: C.a700 }]}>{x.rank}</Text>
              <Text style={[S.body, { flex: 1, fontSize: 14 }]}>{x.name}</Text>
              <Text style={[S.body, { fontSize: 14 }]}>{x.todayS} L</Text>
              <Text style={[S.small, { width: 44, textAlign: 'right', fontSize: 12 }]}>{x.share}</Text>
            </View>
          ))}
        </View>
      </View>
      <Btn variant="primary" icon="download" label="Export PDF" onPress={() => a.toast(rep.label + ' report saved as PDF')} style={{ minHeight: 48 }} textStyle={{ fontSize: 16 }} />
    </View>
  );
}

export function More({ d, a }) {
  return (
    <View style={[S.screen, { gap: 22 }]}>
      <View style={[S.row, { gap: 14 }]}>
        <Blueprint style={{ width: 52, height: 52, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={[S.num, { fontSize: 20 }]}>RK</Text>
        </Blueprint>
        <View>
          <Text style={[S.num, { fontSize: 20 }]}>R. Kulkarni</Text>
          <Text style={S.muted}>Facility Engineer · {d.uid}</Text>
        </View>
      </View>
      <View style={{ borderTopWidth: 1, borderTopColor: C.divider }}>
        <Pressable onPress={() => a.nav('reports', true)} style={({ pressed }) => [S.rowLine, S.between, { paddingVertical: 14 }, pressed && { backgroundColor: C.a100 }]}>
          <Text style={S.body}>Consumption reports</Text>
          <Chevron />
        </Pressable>
        <View style={[S.rowLine, S.between, { paddingVertical: 14 }]}>
          <Text style={S.body}>Hospital</Text>
          <Text style={[S.body, { fontSize: 14, color: C.n700 }]}>{HOSPITAL.name}, {HOSPITAL.city}</Text>
        </View>
        <View style={[S.rowLine, { paddingVertical: 14, gap: 4 }]}>
          <Text style={S.small}>Address</Text>
          <Text style={[S.body, { fontSize: 14, color: C.n700 }]}>{HOSPITAL.address}</Text>
        </View>
        <View style={[S.rowLine, { paddingVertical: 14, gap: 4 }]}>
          <Text style={S.small}>Phone</Text>
          {HOSPITAL.phones.map(p => <Text key={p} style={[S.body, { fontSize: 14, color: C.n700 }]}>{p}</Text>)}
        </View>
      </View>
      <View style={{ gap: 6 }}>
        <Text style={S.h4}>Push notifications</Text>
        <View style={{ borderTopWidth: 1, borderTopColor: C.divider }}>
          {d.notifList.map(n => (
            <View key={n.k} style={[S.rowLine, S.row, { gap: 12, paddingVertical: 12 }]}>
              <View style={{ flex: 1 }}>
                <Text style={S.body}>{n.label}</Text>
                <Text style={[S.small, { fontSize: 12 }]}>{n.sub}</Text>
              </View>
              <Toggle on={n.on} onPress={() => a.toggleNotif(n.k)} />
            </View>
          ))}
        </View>
      </View>
      <Btn label="Log out" onPress={a.logout} style={{ minHeight: 46 }} />
    </View>
  );
}
