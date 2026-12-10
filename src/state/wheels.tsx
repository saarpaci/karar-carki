import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from 'react';

export type CustomWheel = {
  id: string;
  name: string;
  options: string[];
};

/** 'food' is the built-in food wheel; anything else is the id of a custom wheel. */
export type WheelChoice = 'food' | string;

export const MIN_OPTIONS = 2;
export const MAX_OPTIONS = 12;
export const MAX_OPTION_LENGTH = 24;
export const MAX_NAME_LENGTH = 30;

const STORAGE_KEY = 'custom-wheels';

// What a first-time user finds, to show the idea. They can edit or delete it.
const EXAMPLES: CustomWheel[] = [
  {
    id: 'example-movie-night',
    name: 'Movie night',
    options: ['Comedy', 'Action', 'Horror', 'Drama', 'Sci-fi', 'Rom-com'],
  },
];

type WheelsState = {
  wheels: CustomWheel[];
  loaded: boolean;
  selected: WheelChoice;
  select: (choice: WheelChoice) => void;
  save: (wheel: Omit<CustomWheel, 'id'> & { id?: string }) => string;
  remove: (id: string) => void;
};

const WheelsContext = createContext<WheelsState | null>(null);

export function WheelsProvider({ children }: { children: ReactNode }) {
  const [wheels, setWheels] = useState<CustomWheel[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [selected, setSelected] = useState<WheelChoice>('food');

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => setWheels(raw ? parse(raw) : EXAMPLES))
      .catch(() => setWheels(EXAMPLES))
      .finally(() => setLoaded(true));
  }, []);

  // Write every change back to the phone.
  useEffect(() => {
    if (loaded) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(wheels)).catch(() => {});
  }, [wheels, loaded]);

  const save = useCallback<WheelsState['save']>((wheel) => {
    const id = wheel.id ?? `w${Date.now().toString(36)}`;
    const clean: CustomWheel = {
      id,
      name: wheel.name.trim().slice(0, MAX_NAME_LENGTH),
      options: wheel.options.map((o) => o.trim()).filter(Boolean).slice(0, MAX_OPTIONS),
    };
    setWheels((all) =>
      all.some((w) => w.id === id) ? all.map((w) => (w.id === id ? clean : w)) : [...all, clean],
    );
    return id;
  }, []);

  const remove = useCallback((id: string) => {
    setWheels((all) => all.filter((w) => w.id !== id));
    setSelected((current) => (current === id ? 'food' : current));
  }, []);

  return (
    <WheelsContext.Provider value={{ wheels, loaded, selected, select: setSelected, save, remove }}>
      {children}
    </WheelsContext.Provider>
  );
}

export function useWheels() {
  const state = useContext(WheelsContext);
  if (!state) throw new Error('useWheels must be used inside WheelsProvider');
  return state;
}

// Saved data comes from the phone's storage, so check its shape instead of trusting it.
function parse(raw: string): CustomWheel[] {
  try {
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return EXAMPLES;
    return data
      .filter(
        (w) =>
          w &&
          typeof w.id === 'string' &&
          typeof w.name === 'string' &&
          Array.isArray(w.options) &&
          w.options.every((o: unknown) => typeof o === 'string'),
      )
      .map((w) => ({ id: w.id, name: w.name, options: w.options.slice(0, MAX_OPTIONS) }));
  } catch {
    return EXAMPLES;
  }
}
