import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

export type Story = {
  id: string;
  title: string;
  summary: string;
  aiSummary: boolean;
  image: string | null;
  source: string;
  url: string;
  publishedAt: string;
  topics: string[];
};

export type Feed = { generatedAt: string; sources: { name: string; url: string }[]; items: Story[] };

export const TOPICS = [
  { id: 'all', label: 'All' },
  { id: 'model-release', label: 'Model releases' },
  { id: 'ai', label: 'AI' },
  { id: 'startups', label: 'Startups' },
  { id: 'gadgets', label: 'Gadgets' },
];

export const tagFor = (story: Story) =>
  ({ 'model-release': 'Model release', ai: 'AI', startups: 'Startups', gadgets: 'Gadgets' })[story.topics[0]] ?? 'Tech';

export function ago(iso: string, long = false) {
  const minutes = Math.max(1, Math.round((Date.now() - Date.parse(iso)) / 60000));
  const [n, unit, short] = minutes < 60 ? [minutes, 'minute', 'm']
    : minutes < 1440 ? [Math.floor(minutes / 60), 'hour', 'h']
    : [Math.floor(minutes / 1440), 'day', 'd'];
  return long ? `${n} ${unit}${n === 1 ? '' : 's'} ago` : `${n}${short} ago`;
}

// Rebuilt hourly by .github/workflows/feed.yml.
const FEED_URL = process.env.EXPO_PUBLIC_FEED_URL ?? 'https://fortunatefogy.github.io/WhatsToday/feed.json';
const CACHE = 'feed';
const STALE_AFTER = 30 * 60 * 1000;

const isHttps = (u: unknown): u is string => typeof u === 'string' && u.startsWith('https://');

function parse(raw: string): Feed {
  const feed = JSON.parse(raw) as Feed;
  if (!Array.isArray(feed.items) || !Array.isArray(feed.sources)) throw new Error('Bad feed');
  return {
    generatedAt: feed.generatedAt,
    sources: feed.sources.filter((s) => isHttps(s.url)),
    items: feed.items
      .filter((s) => s.id && s.title && isHttps(s.url) && Array.isArray(s.topics))
      .map((s) => ({ ...s, image: isHttps(s.image) ? s.image : null })),
  };
}

export function useFeed() {
  const [feed, setFeed] = useState<Feed | null>(null);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const fetchedAt = useRef(0);

  const refresh = useCallback(async () => {
    setLoading(true);
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), 10000);
    try {
      // The host allows caching for 10 minutes, which would make a refresh return the old feed.
      const res = await fetch(`${FEED_URL}?t=${Date.now()}`, { signal: abort.signal, headers: { 'Cache-Control': 'no-cache' } });
      if (!res.ok) throw new Error(`Feed ${res.status}`);
      const raw = await res.text();
      setFeed(parse(raw));
      setOffline(false);
      fetchedAt.current = Date.now();
      AsyncStorage.setItem(CACHE, raw).catch(() => {});
    } catch {
      setOffline(true);
    } finally {
      clearTimeout(timer);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    AsyncStorage.getItem(CACHE)
      .then((raw) => raw && setFeed((current) => current ?? parse(raw)))
      .catch(() => {})
      .finally(refresh);
    const sub = AppState.addEventListener('change', (state) => state === 'active' && Date.now() - fetchedAt.current > STALE_AFTER && refresh());
    return () => sub.remove();
  }, [refresh]);

  return { feed, loading, offline, refresh };
}
