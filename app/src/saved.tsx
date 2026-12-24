import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';
import { expired, type Story } from './feed';

const KEY = 'saved';
const Saved = createContext<{ saved: Story[]; toggle: (story: Story) => void }>({ saved: [], toggle: () => {} });

// Whole stories are stored because they leave the feed after a few days.
export function SavedProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<Story[] | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => setSaved(raw ? (JSON.parse(raw) as Story[]).filter((s) => !expired(s)) : []))
      .catch(() => setSaved([]));
  }, []);

  useEffect(() => {
    if (saved) AsyncStorage.setItem(KEY, JSON.stringify(saved)).catch(() => {});
  }, [saved]);

  const toggle = (story: Story) =>
    setSaved((list) => list && (list.some((s) => s.id === story.id) ? list.filter((s) => s.id !== story.id) : [story, ...list]));

  return <Saved.Provider value={{ saved: saved ?? [], toggle }}>{children}</Saved.Provider>;
}

export const useSaved = () => useContext(Saved);
