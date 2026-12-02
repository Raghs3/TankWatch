import React, { useState, useEffect, useRef, useMemo } from 'react';
import { View, Text, ScrollView, Pressable, Modal, BackHandler, Image } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useFonts, Barlow_400Regular, Barlow_500Medium, Barlow_700Bold } from '@expo-google-fonts/barlow';
import { BarlowCondensed_400Regular, BarlowCondensed_600SemiBold } from '@expo-google-fonts/barlow-condensed';

import { C, F, ALARM_SIGNAL, LIVE_SIM } from './src/theme';
import { initialState, tick, clock } from './src/data';
import { derive } from './src/derive';
import { S, Icon, Btn, Corners } from './src/ui';
import { Login, Dash, Tanks, TankDetail, Flow, DeptDetail, Pumps, Alerts, Reports, More } from './src/screens';

const SCREENS = { dash: Dash, tanks: Tanks, tankDetail: TankDetail, flow: Flow, deptDetail: DeptDetail, pumps: Pumps, alerts: Alerts, reports: Reports, more: More };
const TABS = [['dash', 'Home', 'home'], ['tanks', 'Tanks', 'tank'], ['flow', 'Flow', 'flow'], ['pumps', 'Pumps', 'pump'], ['alerts', 'Alerts', 'bell']];

export default function App() {
  return (
    <SafeAreaProvider>
      <Main />
    </SafeAreaProvider>
  );
}

function Main() {
  const [fontsLoaded] = useFonts({ Barlow_400Regular, Barlow_500Medium, Barlow_700Bold, BarlowCondensed_400Regular, BarlowCondensed_600SemiBold });
  const [s, setS] = useState(initialState);
  const insets = useSafeAreaInsets();
  const scrollRef = useRef(null);
  const sRef = useRef(s);
  sRef.current = s;
  const toastTimer = useRef(null);

  useEffect(() => {
    if (!LIVE_SIM) return;
    const id = setInterval(() => setS(tick), 2000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => { scrollRef.current?.scrollTo({ y: 0, animated: false }); }, [s.screen]);

  const act = useMemo(() => {
    const set = patch => setS(p => ({ ...p, ...(typeof patch === 'function' ? patch(p) : patch) }));
    const toast = msg => {
      clearTimeout(toastTimer.current);
      set({ toast: msg });
      toastTimer.current = setTimeout(() => set({ toast: null }), 2400);
    };
    const nav = (screen, push) => set(p => ({ screen, stack: push ? [...p.stack, p.screen] : [] }));
    const back = () => set(p => { const st = p.stack.slice(); return { screen: st.pop() || 'dash', stack: st }; });
    const openTank = id => set(p => ({ selTank: id, screen: 'tankDetail', stack: [...p.stack, p.screen] }));
    const openDept = id => set(p => ({ selDept: id, screen: 'deptDetail', stack: [...p.stack, p.screen] }));
    return {
      set, toast, nav, back, openTank, openDept,
      login: uid => set({ uid, screen: 'dash', stack: [] }),
      logout: () => set({ screen: 'login', stack: [] }),
      toggleAuto: () => {
        if (sRef.current.auto) set({ dialog: true });
        else { set({ auto: true }); toast('Auto mode on'); }
      },
      confirmManual: () => { set({ auto: false, dialog: false }); toast('Manual control — pumps unlocked'); },
      closeDialog: () => set({ dialog: false }),
      togglePump: id => {
        const cur = sRef.current;
        if (cur.auto) return;
        const p = cur.pumps.find(x => x.id === id), now = clock(cur.simMin);
        set(st => ({ pumps: st.pumps.map(q => (q.id === id ? { ...q, on: !q.on, at: now } : q)) }));
        toast(p.name + (p.on ? ' stopped' : ' started'));
      },
      ack: id => set(st => ({ alerts: st.alerts.map(x => (x.id === id ? { ...x, ack: true } : x)) })),
      openAlert: al => {
        if (al.target === 'tankDetail') openTank(al.sel);
        else if (al.target === 'deptDetail') openDept(al.sel);
        else nav('pumps');
      },
      toggleNotif: k => set(st => ({ notif: { ...st.notif, [k]: !st.notif[k] } })),
    };
  }, []);

  // Android hardware back button
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      const cur = sRef.current;
      if (cur.dialog) { act.closeDialog(); return true; }
      if (cur.stack.length) { act.back(); return true; }
      if (cur.screen !== 'dash' && cur.screen !== 'login') { act.nav('dash'); return true; }
      return false;
    });
    return () => sub.remove();
  }, []);

  if (!fontsLoaded) return <View style={{ flex: 1, backgroundColor: C.bg }} />;

  const alarm = ALARM_SIGNAL ? C.alarm : C.a900;
  const d = derive(s, act, alarm);
  const Screen = SCREENS[s.screen];
  const iconBtn = { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' };

  return (
    // On wide screens (desktop browser) keep the phone-sized layout centred instead of stretching it.
    <View style={{ flex: 1, backgroundColor: C.surface, alignItems: 'center' }}>
    <View style={{ flex: 1, width: '100%', maxWidth: 480, backgroundColor: C.bg, paddingTop: insets.top }}>
      <StatusBar style="dark" />
      {s.screen === 'login' ? (
        <View style={{ flex: 1, paddingBottom: insets.bottom }}><Login a={act} alarm={alarm} /></View>
      ) : (
        <>
          {d.isRoot ? (
            <View style={[S.row, { gap: 10, paddingLeft: 8, paddingRight: 12, paddingVertical: 6 }]}>
              <Pressable onPress={() => act.nav('more', true)} style={iconBtn} accessibilityLabel="Menu"><Icon name="menu" /></Pressable>
              <Image source={require('./assets/emblem.png')} style={{ width: 18, height: 36 }} resizeMode="contain" accessibilityLabel="Chellaram Hospital logo" />
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: F.head, fontSize: 19, color: C.text }}>Chellaram Hospital</Text>
                <Text style={S.small}>Water Monitor · {d.clock}</Text>
              </View>
              <Pressable onPress={() => act.nav('alerts')} style={iconBtn} accessibilityLabel="Alerts">
                <Icon name="bell" />
                {d.badge > 0 ? <Badge n={d.badge} color={alarm} style={{ top: 6, right: 5 }} /> : null}
              </Pressable>
            </View>
          ) : (
            <View style={[S.row, { gap: 4, paddingLeft: 4, paddingRight: 16, paddingVertical: 6 }]}>
              <Pressable onPress={act.back} style={iconBtn} accessibilityLabel="Back"><Icon name="back" /></Pressable>
              <Text numberOfLines={1} style={{ flex: 1, fontFamily: F.head, fontSize: 21, color: C.text }}>{d.title}</Text>
              <Text style={S.small}>{d.clock}</Text>
            </View>
          )}

          <ScrollView ref={scrollRef} style={{ flex: 1 }} contentContainerStyle={{ paddingTop: 4 }}>
            <Screen d={d} a={act} s={s} />
          </ScrollView>

          <View style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: C.divider, paddingBottom: Math.max(insets.bottom, 8), backgroundColor: C.bg }}>
            {TABS.map(([k, label, icon]) => {
              const on = d.activeTab === k, color = on ? C.a700 : C.n700;
              return (
                <Pressable key={k} onPress={() => act.nav(k)} style={{ flex: 1, alignItems: 'center', gap: 3, paddingTop: 9, paddingBottom: 4, borderTopWidth: 2, borderTopColor: on ? C.accent : 'transparent', marginTop: -1 }}>
                  <Icon name={icon} color={color} />
                  <Text style={{ fontFamily: F.body, fontSize: 10.5, letterSpacing: 0.6, textTransform: 'uppercase', color }}>{label}</Text>
                  {k === 'alerts' && d.badge > 0 ? <Badge n={d.badge} color={alarm} style={{ top: 4, left: '55%' }} /> : null}
                </Pressable>
              );
            })}
          </View>
        </>
      )}

      {s.toast ? (
        <View pointerEvents="none" style={{ position: 'absolute', left: 16, right: 16, bottom: insets.bottom + 84, backgroundColor: C.a900, paddingHorizontal: 14, paddingVertical: 12 }}>
          <Text style={{ fontFamily: F.body, fontSize: 14, color: C.bg }}>{s.toast}</Text>
        </View>
      ) : null}

      <Modal visible={s.dialog} transparent animationType="fade" onRequestClose={act.closeDialog}>
        <View style={{ flex: 1, backgroundColor: 'rgba(43,43,45,0.5)', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <View style={{ width: '100%', maxWidth: 440, backgroundColor: C.bg, borderWidth: 1, borderColor: C.divider, padding: 16, gap: 10 }}>
            <Corners />
            <Text style={{ fontFamily: F.head, fontSize: 20, color: C.text }}>Switch to manual control?</Text>
            <Text style={[S.body, { fontSize: 14, opacity: 0.85 }]}>Pumps will no longer start or stop with tank levels. You will need to run each pump yourself.</Text>
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
              <Btn label="Cancel" onPress={act.closeDialog} style={{ minHeight: 44 }} />
              <Btn variant="primary" label="Switch to manual" onPress={act.confirmManual} style={{ minHeight: 44 }} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
    </View>
  );
}

function Badge({ n, color, style }) {
  return (
    <View style={[{ position: 'absolute', minWidth: 16, height: 16, paddingHorizontal: 3, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }, style]}>
      <Text style={{ fontFamily: F.bold, fontSize: 10, color: '#fff' }}>{n}</Text>
    </View>
  );
}
