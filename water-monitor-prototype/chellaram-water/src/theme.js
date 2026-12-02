// Industry design tokens (from styles.css), translated for React Native.
export const C = {
  bg: '#f2f2f3',
  surface: '#e9e9ea',
  text: '#1d1f20',
  accent: '#5980a6',
  divider: 'rgba(29,31,32,0.16)',
  cornerInk: 'rgba(29,31,32,0.55)',
  n200: '#e7e7ea',
  n300: '#d4d4d7',
  n500: '#98989b',
  n600: '#7a7a7d',
  n700: '#5d5d60',
  a100: '#eef6ff',
  a200: '#d6ebff',
  a600: '#597ea3',
  a700: '#416180',
  a800: '#2c455d',
  a900: '#1d2d3d',
  alarm: '#b8532e',
};

export const F = {
  body: 'Barlow_400Regular',
  medium: 'Barlow_500Medium',
  bold: 'Barlow_700Bold',
  head: 'BarlowCondensed_600SemiBold',
  headReg: 'BarlowCondensed_400Regular',
};

// true = warm signal colour for alarms; false = mono steel (accent-900)
export const ALARM_SIGNAL = true;

// true = simulated live data (15x speed). Set false once real sensors are connected.
export const LIVE_SIM = true;
