import AsyncStorage from '@react-native-async-storage/async-storage';
import { Asset } from 'expo-asset';
import { useCallback, useEffect, useRef, useState } from 'react';

const STORAGE_KEY = 'sound-on';
// Slices pass the pointer up to ~30 times a second at the start; a click every 55 ms still sounds continuous.
const MIN_TICK_GAP_MS = 55;

/**
 * Web version of the wheel's sounds. Browsers (iPhone Safari above all) are slow to rewind and replay an
 * <audio> element, which delayed the clicks and stalled the wheel. The Web Audio API plays a decoded sound
 * in a few milliseconds without touching the page, so it is used here instead.
 */
export function useSounds() {
  const [soundOn, setSoundOn] = useState(true);
  const ctx = useRef<AudioContext | null>(null);
  const buffers = useRef<{ tick?: AudioBuffer; win?: AudioBuffer }>({});
  const lastTick = useRef(0);

  useEffect(() => {
    const Ctx = window.AudioContext ?? (window as any).webkitAudioContext;
    if (!Ctx) return;
    const context: AudioContext = new Ctx();
    ctx.current = context;

    const load = async (module: number) => {
      const uri = Asset.fromModule(module).uri;
      const data = await (await fetch(uri)).arrayBuffer();
      return context.decodeAudioData(data);
    };
    load(require('@/assets/sounds/tick.wav'))
      .then((b) => (buffers.current.tick = b))
      .catch(() => {});
    load(require('@/assets/sounds/win.wav'))
      .then((b) => (buffers.current.win = b))
      .catch(() => {});

    AsyncStorage.getItem(STORAGE_KEY)
      .then((value) => {
        if (value === 'off') setSoundOn(false);
      })
      .catch(() => {});

    return () => {
      context.close().catch(() => {});
    };
  }, []);

  const play = (buffer: AudioBuffer | undefined, volume: number) => {
    const context = ctx.current;
    if (!context || !buffer) return;
    const source = context.createBufferSource();
    const gain = context.createGain();
    gain.gain.value = volume;
    source.buffer = buffer;
    source.connect(gain).connect(context.destination);
    source.start();
  };

  /** Browsers only allow sound after a tap: call this from the spin button. */
  const unlock = useCallback(() => {
    const context = ctx.current;
    if (!context) return;
    // On an iPhone, Web Audio follows the silent switch unless the page asks for media playback.
    const session = (navigator as any).audioSession;
    if (session && session.type !== 'playback') session.type = 'playback';
    context.resume().catch(() => {});
    // iOS also wants a sound started inside the tap itself: a silent one-sample buffer does it.
    const source = context.createBufferSource();
    source.buffer = context.createBuffer(1, 1, context.sampleRate);
    source.connect(context.destination);
    source.start();
  }, []);

  const toggleSound = useCallback(() => {
    setSoundOn((on) => {
      AsyncStorage.setItem(STORAGE_KEY, on ? 'off' : 'on').catch(() => {});
      return !on;
    });
  }, []);

  const playTick = useCallback(() => {
    if (!soundOn) return;
    const now = performance.now();
    if (now - lastTick.current < MIN_TICK_GAP_MS) return;
    lastTick.current = now;
    play(buffers.current.tick, 0.45);
  }, [soundOn]);

  const playWin = useCallback(() => {
    if (soundOn) play(buffers.current.win, 0.8);
  }, [soundOn]);

  return { soundOn, toggleSound, playTick, playWin, unlock };
}
