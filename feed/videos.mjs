const API = 'https://www.googleapis.com/youtube/v3';

export const CATEGORIES = [
  { id: 'ai', query: 'new AI tools' },
  { id: 'apps', query: 'best new apps' },
  { id: 'gadgets', query: 'new tech gadgets review' },
  { id: 'coding', query: 'programming tutorial for developers' },
  { id: 'growth', query: 'self improvement productivity habits' },
];

const CLICKBAIT = /giveaway|free money|get rich|earn \$|hack any|you won'?t believe|#shorts|prank/i;
const PER_CATEGORY = 10;

async function call(path, params, key) {
  const res = await fetch(`${API}/${path}?${new URLSearchParams(params)}`, {
    headers: { 'x-goog-api-key': key },
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) {
    const { error } = await res.json().catch(() => ({}));
    throw new Error(`YouTube ${path} ${res.status} ${error?.errors?.[0]?.reason ?? ''} ${error?.message ?? ''} ${JSON.stringify(error?.details ?? [])}`);
  }
  return res.json();
}

function clock(iso) {
  const [, h = 0, m = 0, s = 0] = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso) ?? [];
  const tail = `${String(m).padStart(h ? 2 : 1, '0')}:${String(s).padStart(2, '0')}`;
  return h ? `${h}:${tail}` : tail;
}

// shortcut: "medium" means 4 to 20 minutes and skips Shorts; a second search per category would add long videos.
async function search(category, key) {
  const found = await call('search', {
    part: 'snippet', type: 'video', order: 'relevance', maxResults: '25', q: category.query,
    publishedAfter: new Date(Date.now() - 2 * 864e5).toISOString(),
    relevanceLanguage: 'en', videoDuration: 'medium', safeSearch: 'moderate',
  }, key);
  const ids = found.items.map((i) => i.id.videoId);
  if (!ids.length) return [];
  // Keeps YouTube's own order; this call only adds the duration and unescaped text.
  const details = await call('videos', { part: 'snippet,contentDetails,status', id: ids.join(',') }, key);
  const byId = new Map(details.items.map((v) => [v.id, v]));
  return ids.map((id) => byId.get(id)).filter(Boolean);
}

const wanted = ({ snippet, status }) =>
  status?.embeddable !== false && // the app plays videos in YouTube's embedded player
  !CLICKBAIT.test(snippet.title) &&
  snippet.liveBroadcastContent === 'none' &&
  (snippet.defaultAudioLanguage ?? 'en').startsWith('en');

export async function buildVideos(key) {
  const results = await Promise.allSettled(CATEGORIES.map((c) => search(c, key)));
  if (results.every((r) => r.status === 'rejected')) throw results[0].reason;

  const taken = new Set();
  const lists = results.map((result, n) => {
    if (result.status === 'rejected') {
      console.warn(`${CATEGORIES[n].id}: ${result.reason.message}`);
      return [];
    }
    const channels = new Map();
    const picked = [];
    for (const video of result.value) {
      const { snippet } = video;
      const count = channels.get(snippet.channelId) ?? 0;
      if (picked.length === PER_CATEGORY || count === 2 || taken.has(video.id) || !wanted(video)) continue;
      channels.set(snippet.channelId, count + 1);
      taken.add(video.id);
      picked.push({
        id: video.id,
        title: snippet.title,
        summary: snippet.description.trim(),
        aiSummary: false,
        image: (snippet.thumbnails.maxres ?? snippet.thumbnails.high)?.url ?? null,
        source: snippet.channelTitle,
        url: `https://www.youtube.com/watch?v=${video.id}`,
        publishedAt: snippet.publishedAt,
        topics: [CATEGORIES[n].id],
        duration: clock(video.contentDetails.duration),
      });
    }
    return picked;
  });

  // "All" alternates between categories.
  const items = Array.from({ length: PER_CATEGORY }, (_, i) => lists.flatMap((list) => list[i] ?? [])).flat();
  return {
    generatedAt: new Date().toISOString(),
    sources: [{ name: 'YouTube', url: 'https://www.youtube.com' }],
    items,
    partial: results.some((r) => r.status === 'rejected'),
  };
}
