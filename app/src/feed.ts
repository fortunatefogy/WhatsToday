import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

export type Story = {
  id: string;
  title: string;
  summary: string;
  aiSummary: boolean;
  image: string | null;
  also?: { source: string; url: string }[];
  source: string;
  url: string;
  publishedAt: string;
  topics: string[];
  duration?: string; // videos only
};

export type Feed = { generatedAt: string; sources: { name: string; url: string }[]; items: Story[] };

export const TOPICS = [
  { id: 'all', label: 'All' },
  { id: 'model-release', label: 'Model releases' },
  { id: 'ai', label: 'AI' },
  { id: 'startups', label: 'Startups' },
  { id: 'gadgets', label: 'Gadgets' },
  { id: 'dev', label: 'Developer' },
  { id: 'growth', label: 'Self-growth' },
];

export const VIDEO_TOPICS = [
  { id: 'all', label: 'All' },
  { id: 'ai', label: 'AI & tools' },
  { id: 'apps', label: 'New apps' },
  { id: 'gadgets', label: 'Gadgets' },
  { id: 'coding', label: 'Coding' },
  { id: 'growth', label: 'Self-growth' },
];

// YouTube's terms allow keeping its data for 30 days.
export const expired = (s: Story) => !!s.duration && Date.now() - Date.parse(s.publishedAt) > 30 * 864e5;

export const tagFor = (story: Story) =>
  ({ 'model-release': 'Model release', ai: 'AI', startups: 'Startups', gadgets: 'Gadgets', dev: 'Developer', growth: 'Self-growth' })[story.topics[0]] ?? 'Tech';

export function ago(iso: string, long = false) {
  const minutes = Math.max(1, Math.round((Date.now() - Date.parse(iso)) / 60000));
  const [n, unit, short] = minutes < 60 ? [minutes, 'minute', 'm']
    : minutes < 1440 ? [Math.floor(minutes / 60), 'hour', 'h']
    : [Math.floor(minutes / 1440), 'day', 'd'];
  return long ? `${n} ${unit}${n === 1 ? '' : 's'} ago` : `${n}${short} ago`;
}

// The server (feed/api/feed.mjs) builds on demand; the hourly GitHub Pages copy is the fallback.
const FEED_URLS = process.env.EXPO_PUBLIC_FEED_URL
  ? [process.env.EXPO_PUBLIC_FEED_URL]
  : ['https://whatstoday-feed.vercel.app/api/feed', 'https://fortunatefogy.github.io/WhatsToday/feed.json'];
const SOURCES = {
  news: { urls: FEED_URLS, cache: 'feed' },
  videos: { urls: ['https://whatstoday-feed.vercel.app/api/videos'], cache: 'videos' },
};
const CHECK_EVERY = 5 * 60 * 1000;

const isHttps = (u: unknown): u is string => typeof u === 'string' && u.startsWith('https://');

function parse(raw: string): Feed {
  const feed = JSON.parse(raw) as Feed;
  if (!Array.isArray(feed.items) || !Array.isArray(feed.sources)) throw new Error('Bad feed');
  return {
    generatedAt: feed.generatedAt,
    sources: feed.sources.filter((s) => isHttps(s.url)),
    items: feed.items
      .filter((s) => s.id && s.title && isHttps(s.url) && Array.isArray(s.topics) && !expired(s))
      .map((s) => ({ ...s, image: isHttps(s.image) ? s.image : null })),
  };
}

// Returns the first feed that loads. The server's CDN caches it for 5 minutes.
async function download(urls: string[]) {
  for (const [n, url] of urls.entries()) {
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), n < urls.length - 1 ? 20000 : 10000);
    try {
      // GitHub Pages allows caching for 10 minutes, which would make a refresh return the old feed.
      const res = await fetch(url.endsWith('.json') ? `${url}?t=${Date.now()}` : url, { signal: abort.signal });
      if (!res.ok) throw new Error(`Feed ${res.status}`);
      const raw = await res.text();
      return { raw, feed: parse(raw) };
    } catch (error) {
      if (n === urls.length - 1) throw error;
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error('No feed URL');
}

export type Kind = keyof typeof SOURCES;

export async function cached(kind: Kind) {
  try {
    const raw = await AsyncStorage.getItem(SOURCES[kind].cache);
    return raw ? parse(raw) : null;
  } catch {
    return null;
  }
}

// For widgets and background work: the newest feed, or the last one kept.
export async function load(kind: Kind) {
  try {
    const { raw, feed } = await download(SOURCES[kind].urls);
    await AsyncStorage.setItem(SOURCES[kind].cache, raw);
    return feed;
  } catch {
    return cached(kind);
  }
}

export function useFeed(kind: Kind = 'news') {
  const { urls, cache } = SOURCES[kind];
  const [feed, setFeed] = useState<Feed | null>(null);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [fresh, setFresh] = useState(0);
  const pending = useRef<Awaited<ReturnType<typeof download>> | null>(null);
  const seen = useRef(new Set<string>());

  const unseen = (items: Story[]) => items.filter((s) => !seen.current.has(s.id)).length;

  const apply = useCallback(
    (next: Awaited<ReturnType<typeof download>>) => {
      pending.current = null;
      setFresh(0);
      seen.current = new Set(next.feed.items.map((s) => s.id));
      setFeed(next.feed);
      AsyncStorage.setItem(cache, next.raw).catch(() => {});
    },
    [cache],
  );

  // Resolves to the number of stories not seen before, or null if the download failed.
  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const next = await download(urls);
      const added = unseen(next.feed.items);
      apply(next);
      setOffline(false);
      return added;
    } catch {
      setOffline(true);
      return null;
    } finally {
      setLoading(false);
    }
  }, [urls, apply]);

  // Looks for new stories without touching the list, so reading is never interrupted.
  const check = useCallback(async () => {
    try {
      const next = await download(urls);
      const added = unseen(next.feed.items);
      setOffline(false);
      if (!added) return;
      pending.current = next;
      setFresh(added);
    } catch {}
  }, [urls]);

  const showNew = useCallback(() => {
    if (pending.current) apply(pending.current);
  }, [apply]);

  useEffect(() => {
    AsyncStorage.getItem(cache)
      .then((raw) => {
        if (!raw) return;
        const cached = parse(raw);
        seen.current = new Set(cached.items.map((s) => s.id));
        setFeed((current) => current ?? cached);
      })
      .catch(() => {})
      .finally(refresh);
    const sub = AppState.addEventListener('change', (state) => state === 'active' && check());
    const timer = setInterval(() => AppState.currentState === 'active' && check(), CHECK_EVERY);
    return () => {
      sub.remove();
      clearInterval(timer);
    };
  }, [cache, refresh, check]);

  return { feed, loading, offline, refresh, fresh, showNew };
}
