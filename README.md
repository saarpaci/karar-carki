# Spin to Eat 🍽️

A small Android/iPhone app that answers "what should we eat?" with a spinning wheel. Built with Expo (React Native) as a learning project, without installing Android Studio or Xcode.

## What it does

- **Food wheel**: 8 random dishes from a pool of 41, picked for breakfast, lunch or dinner by the time of day (or by hand). A fresh set every time the app opens; "New dishes" reshuffles.
- **Spin**: the winner is chosen first, then the wheel eases to a stop under the pointer, with a click and a light buzz per slice and a chime at the end. Sound can be turned off and the setting is remembered.
- **After the spin**: "Find nearby" shows the 3 closest places that serve the dish (OpenStreetMap, ranked by distance) with walking directions in Google Maps; shortcuts open Uber Eats, Just Eat and Deliveroo.
- **Your own wheels**: make wheels for anything ("Who does the dishes?", "Movie night"), with 2 to 12 options, saved on the phone.

## How it is built

| Part | Where | What it uses |
| --- | --- | --- |
| Screens | `src/app/` | Expo Router: `index.tsx` (wheel), `wheel/[id].tsx` (make or edit a wheel) |
| The wheel | `src/components/wheel.tsx` | `react-native-svg` for slices, Reanimated for the spin |
| Nearby places | `src/data/nearby.ts`, `src/components/nearby-sheet.tsx` | `expo-location`, Overpass API (OpenStreetMap) |
| Dishes and meals | `src/data/foods.ts` | each dish lists its meals and OpenStreetMap cuisines |
| Saved wheels | `src/state/wheels.tsx` | React context + AsyncStorage |
| Sounds | `src/hooks/use-sounds.ts` (phone), `use-sounds.web.ts` (web) | `expo-audio`; Web Audio API on the web. The sounds in `assets/sounds/` were generated for this app |
| Colours and fonts | `src/theme.ts` | Fredoka font |

## Running it

```bash
npm install
npx expo start          # then open in Expo Go or a development build
npx tsc --noEmit        # type check
npx expo lint           # lint
```

Builds run in the cloud with EAS: `eas.json` has a `preview` profile that makes an APK to install directly on an Android phone, and a `production` profile for Google Play.

## Not in this version

Google Play release, ads, a paid Pro version, and ratings or prices for nearby places (which would need Google Places). Those are planned for a later project.
