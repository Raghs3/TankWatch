# Chellaram Hospital — Water Monitor (Expo)

React Native version of the prototype. Runs in **Expo Go**.

## Run it on your phone

1. Install **Node.js LTS** on your computer, and **Expo Go** on your phone (Play Store / App Store). Phone and computer must be on the same Wi‑Fi.
2. Create a blank Expo project:
   ```bash
   npx create-expo-app@latest chellaram-water --template blank
   cd chellaram-water
   ```
3. Install the dependencies (`expo install` picks versions that match your Expo Go):
   ```bash
   npx expo install react-native-svg react-native-safe-area-context expo-font @expo-google-fonts/barlow @expo-google-fonts/barlow-condensed
   ```
4. Copy the files from this folder into the project, replacing `App.js`:
   ```
   App.js
   src/theme.js
   src/data.js
   src/derive.js
   src/ui.js
   src/screens.js
   ```
5. Start it:
   ```bash
   npx expo start
   ```
   Scan the QR code — Android: from inside Expo Go; iPhone: with the Camera app.
   If the phone can't connect, use `npx expo start --tunnel`.

Log in with any staff ID and password.

## Files

- `App.js` — app shell: navigation, header, tab bar, dialog, toast, Android back button.
- `src/screens.js` — Login, Home, Tanks, Tank detail, Flow, Department detail, Pumps, Alerts, Reports, More.
- `src/ui.js` — design-system pieces: blueprint frame with corner marks, buttons, segmented control, toggle, tank gauge, charts, Lucide icons.
- `src/data.js` — sample tanks / departments / pumps / alerts and the live simulation (`tick`).
- `src/derive.js` — turns state into display values.
- `src/theme.js` — colours and fonts. `ALARM_SIGNAL` switches alarm colour; `LIVE_SIM` turns the simulation off.

## Connecting real sensors

All data starts in `initialState()` and updates in `tick()` (`src/data.js`). Replace `tick` with a fetch / WebSocket / MQTT listener that writes the same fields (`tanks[].level`, `depts[].flow`, `depts[].today`, `pumps[].on`, `alerts`) and the screens will follow.
