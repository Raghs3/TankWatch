// Industry building blocks: blueprint frames, buttons, segmented control, toggle, gauges, charts, icons.
import React, { useEffect, useRef } from 'react';
import { View, Text, Pressable, Animated, StyleSheet } from 'react-native';
import Svg, { Path, Rect, Ellipse, Line } from 'react-native-svg';
import { C, F } from './theme';

export const S = StyleSheet.create({
  kicker: { fontFamily: F.body, fontSize: 10.5, letterSpacing: 1, textTransform: 'uppercase', color: C.a700 },
  muted: { fontFamily: F.body, fontSize: 13, color: C.n700 },
  small: { fontFamily: F.body, fontSize: 11, color: C.n700 },
  body: { fontFamily: F.body, fontSize: 15, color: C.text },
  medium: { fontFamily: F.medium, fontSize: 15, color: C.text },
  h1: { fontFamily: F.head, fontSize: 46, lineHeight: 48, color: C.text },
  h3: { fontFamily: F.head, fontSize: 28, color: C.text },
  h4: { fontFamily: F.head, fontSize: 20, color: C.text },
  num: { fontFamily: F.head, color: C.text, fontVariant: ['tabular-nums'] },
  rowLine: { borderBottomWidth: 1, borderBottomColor: C.divider },
  screen: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 32, gap: 20 },
  row: { flexDirection: 'row', alignItems: 'center' },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});

const st = StyleSheet.create({
  bp: { borderWidth: 1, borderColor: C.divider },
  corner: { position: 'absolute', width: 11, height: 11 },
  cv: { position: 'absolute', left: 5, top: 0, width: 1, height: 11, backgroundColor: C.cornerInk },
  ch: { position: 'absolute', top: 5, left: 0, height: 1, width: 11, backgroundColor: C.cornerInk },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderWidth: 1, paddingHorizontal: 12, minHeight: 38 },
  btnText: { fontFamily: F.head, fontSize: 15 },
});

const CORNERS = [{ top: -6, left: -6 }, { top: -6, right: -6 }, { bottom: -6, left: -6 }, { bottom: -6, right: -6 }];
export function Corners() {
  return (
    <>
      {CORNERS.map((p, i) => (
        <View key={i} pointerEvents="none" style={[st.corner, p]}>
          <View style={st.cv} />
          <View style={st.ch} />
        </View>
      ))}
    </>
  );
}

export function Blueprint({ children, style, onPress }) {
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [st.bp, pressed && { backgroundColor: C.a100 }, style]}>
        <Corners />
        {children}
      </Pressable>
    );
  }
  return (
    <View style={[st.bp, style]}>
      <Corners />
      {children}
    </View>
  );
}

export function Btn({ variant = 'secondary', label, onPress, icon, style, textStyle, disabled }) {
  const primary = variant === 'primary', ghost = variant === 'ghost';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        st.btn,
        primary && { backgroundColor: pressed ? C.a700 : C.accent, borderColor: C.accent },
        variant === 'secondary' && { borderColor: C.divider, backgroundColor: pressed ? 'rgba(29,31,32,0.1)' : 'transparent' },
        ghost && { borderColor: 'transparent', paddingHorizontal: 4, backgroundColor: pressed ? 'rgba(89,128,166,0.15)' : 'transparent' },
        disabled && { opacity: 0.45 },
        style,
      ]}
    >
      {primary ? <Corners /> : null}
      {icon ? <Icon name={icon} size={18} color={primary ? C.bg : C.a700} /> : null}
      <Text numberOfLines={1} style={[st.btnText, { color: primary ? C.bg : ghost ? C.a700 : C.text }, textStyle]}>{label}</Text>
    </Pressable>
  );
}

export function Tag({ label, color, bg, border }) {
  return (
    <View style={{ paddingHorizontal: 9, paddingVertical: 2, backgroundColor: bg || 'transparent', borderWidth: 1, borderColor: border || 'transparent' }}>
      <Text style={{ fontFamily: F.body, fontSize: 11, letterSpacing: 0.2, color }}>{label}</Text>
    </View>
  );
}

export function Seg({ options, value, onChange }) {
  return (
    <View style={{ flexDirection: 'row', borderWidth: 1, borderColor: C.divider }}>
      {options.map(([v, l], i) => {
        const on = v === value;
        return (
          <Pressable
            key={v}
            onPress={() => onChange(v)}
            style={({ pressed }) => ({
              flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center',
              backgroundColor: on ? C.accent : pressed ? 'rgba(29,31,32,0.07)' : 'transparent',
              borderLeftWidth: i ? 1 : 0, borderLeftColor: C.divider,
            })}
          >
            <Text style={{ fontFamily: F.body, fontSize: 13, color: on ? C.bg : C.text }}>{l}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Toggle({ on, onPress }) {
  const x = useRef(new Animated.Value(on ? 1 : 0)).current;
  useEffect(() => { Animated.timing(x, { toValue: on ? 1 : 0, duration: 180, useNativeDriver: true }).start(); }, [on]);
  return (
    <Pressable onPress={onPress} hitSlop={10} style={{ width: 46, height: 26, borderWidth: 1, borderColor: on ? C.accent : C.n500, backgroundColor: on ? C.accent : 'transparent' }}>
      <Animated.View style={{ position: 'absolute', top: 4, left: 4, width: 16, height: 16, backgroundColor: on ? C.bg : C.n500, transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [0, 21] }) }] }} />
    </Pressable>
  );
}

export function DashLine({ bottom, top, color = C.n600 }) {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom, top, height: 1 }}>
      <Svg width="100%" height={1}>
        <Line x1="0" y1="0.5" x2="100%" y2="0.5" stroke={color} strokeWidth={1} strokeDasharray="4,3" />
      </Svg>
    </View>
  );
}

export function TankGauge({ level, fill, width, height }) {
  return (
    <View style={{ width, height, borderWidth: 1, borderColor: C.n500, overflow: 'hidden' }}>
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: `${level}%`, backgroundColor: fill }} />
      <DashLine bottom="30%" />
    </View>
  );
}

export function LineChart({ line, area, height = 130, vbW = 320, vbH = 120, guides = [30, 60, 90], threshold, border = true }) {
  return (
    <View style={{ height, borderBottomWidth: border ? 1 : 0, borderBottomColor: C.divider }}>
      <Svg width="100%" height={height} viewBox={`0 0 ${vbW} ${vbH}`} preserveAspectRatio="none">
        {guides.map(y => <Line key={y} x1="0" x2={vbW} y1={y} y2={y} stroke={C.n300} strokeWidth={1} vectorEffect="non-scaling-stroke" />)}
        {threshold != null ? <Line x1="0" x2={vbW} y1={threshold} y2={threshold} stroke={C.text} strokeWidth={1} strokeDasharray="4,3" vectorEffect="non-scaling-stroke" /> : null}
        <Path d={area} fill={C.a200} />
        <Path d={line} fill="none" stroke={C.accent} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
      </Svg>
    </View>
  );
}

export function Axis({ labels }) {
  return (
    <View style={S.between}>
      {labels.map((l, i) => <Text key={i} style={{ fontFamily: F.body, fontSize: 10, color: C.n700 }}>{l}</Text>)}
    </View>
  );
}

// Lucide icons, stroke 1.5
const ICONS = {
  menu: [['p', 'M4 6h16M4 12h16M4 18h16']],
  bell: [['p', 'M10.268 21a2 2 0 0 0 3.464 0'], ['p', 'M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326']],
  back: [['p', 'm15 18-6-6 6-6']],
  chevron: [['p', 'm9 18 6-6-6-6']],
  home: [['r', 3, 3, 7, 9], ['r', 14, 3, 7, 5], ['r', 14, 12, 7, 9], ['r', 3, 16, 7, 5]],
  tank: [['e'], ['p', 'M3 5v14a9 3 0 0 0 18 0V5'], ['p', 'M3 12a9 3 0 0 0 18 0']],
  flow: [
    ['p', 'M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1'],
    ['p', 'M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1'],
    ['p', 'M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1'],
  ],
  pump: [['p', 'M10.827 16.379a6.082 6.082 0 0 1-8.618-7.002l5.412 1.45a6.082 6.082 0 0 1 7.002-8.618l-1.45 5.412a6.082 6.082 0 0 1 8.618 7.002l-5.412-1.45a6.082 6.082 0 0 1-7.002 8.618l1.45-5.412Z'], ['p', 'M12 12v.01']],
  power: [['p', 'M12 2v10'], ['p', 'M18.4 6.6a9 9 0 1 1-12.77.04']],
  download: [['p', 'M12 15V3'], ['p', 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4'], ['p', 'm7 10 5 5 5-5']],
};

export function Icon({ name, size = 22, color = C.text }) {
  const p = { stroke: color, strokeWidth: 1.5, fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {ICONS[name].map((x, i) =>
        x[0] === 'p' ? <Path key={i} d={x[1]} {...p} />
          : x[0] === 'r' ? <Rect key={i} x={x[1]} y={x[2]} width={x[3]} height={x[4]} {...p} />
            : <Ellipse key={i} cx={12} cy={5} rx={9} ry={3} {...p} />
      )}
    </Svg>
  );
}
