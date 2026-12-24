import { buildFeed } from '../pipeline.mjs';

const PUBLISHED = 'https://fortunatefogy.github.io/WhatsToday/feed.json';
let last;

export default async function handler(req, res) {
  try {
    const published = await fetch(`${PUBLISHED}?t=${Date.now()}`, { signal: AbortSignal.timeout(5000) })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);
    // Without a base every story would need its page fetched, so let the app fall back instead.
    if (!published && !last) return res.status(503).json({ error: 'No base feed' });
    // Later entries win, so the published AI summaries take priority.
    const previous = { items: [...(last?.items ?? []), ...(published?.items ?? [])] };
    last = await buildFeed(previous, { timeout: 5000, maxPages: 20 });
    // No stale-while-revalidate: a pull must not get the old list back.
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300');
    res.status(200).json(last);
  } catch (error) {
    console.error(error.message);
    res.status(502).json({ error: 'Feed build failed' });
  }
}
