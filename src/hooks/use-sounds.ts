import AsyncStorage from '@react-native-async-storage/async-storage';
import { type AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { useCallback, useEffect, useRef, useState } from 'react';

const STORAGE_KEY = 'sound-on';
// Ticks come fast at the start of a spin, so a few players take turns.
const TICK_PLAYERS = 4;
// Slices pass the pointer up to ~30 times a second at the start; a click every 55 ms still sounds continuous.
const MIN_TICK_GAP_MS = 55;

/** The wheel's sounds, and a sound on/off setting that is remembered between launches. */
export function useSounds() {
  const [soundOn, setSoundOn] = useState(true);
  const ticks = useRef<AudioPlayer[]>([]);
  const win = useRef<AudioPlayer | null>(null);
  const next = useRef(0);
  const lastTick = useRef(0);

  useEffect(() => {
    // Play alongside the person's music, and stay quiet when an iPhone is on silent.
    setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch(() => {});

    ticks.current = Array.from({ length: TICK_PLAYERS }, () => {
      const player = createAudioPlayer(require('@/assets/sounds/tick.wav'));
      player.volume = 0.45;
      return player;
    });
    win.current = createAudioPlayer(require('@/assets/sounds/win.wav'));
    win.current.volume = 0.8;

    AsyncStorage.getItem(STORAGE_KEY)
      .then((value) => {
        if (value === 'off') setSoundOn(false);
      })
      .catch(() => {});

    return () => {
      ticks.current.forEach((player) => player.remove());
      win.current?.remove();
    };
  }, []);

  const toggleSound = useCallback(() => {
    setSoundOn((on) => {
      AsyncStorage.setItem(STORAGE_KEY, on ? 'off' : 'on').catch(() => {});
      return !on;
    });
  }, []);

  const playTick = useCallback(() => {
    if (!soundOn) return;
    const now = Date.now();
    if (now - lastTick.current < MIN_TICK_GAP_MS) return;
    lastTick.current = now;
    const player = ticks.current[next.current % TICK_PLAYERS];
    next.current += 1;
    if (!player) return;
    player.seekTo(0).catch(() => {});
    player.play();
  }, [soundOn]);

  const playWin = useCallback(() => {
    if (!soundOn || !win.current) return;
    win.current.seekTo(0).catch(() => {});
    win.current.play();
  }, [soundOn]);

  // Only needed on the web, where sound has to be unlocked by a tap.
  const unlock = useCallback(() => {}, []);

  return { soundOn, toggleSound, playTick, playWin, unlock };
}
