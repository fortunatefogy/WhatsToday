import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { SOURCES } from './sources.mjs';
import { LABS, cleanUrl, dedupe, idFor, maxAge, needsPage, pageMeta, parseFeed, summarize, topicsFor, trimWords } from './lib.mjs';

const OUT = new URL('./out/feed.json', import.meta.url);
try { process.loadEnvFile(new URL('./.env', import.meta.url)); } catch {}

async function get(url) {
  const res = await fetch(url, {
    headers: { 'user-agent': 'Mozilla/5.0 (compatible; WhatsTodayFeed/1.0)' },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.text();
}

async function pool(items, size, work) {
  const queue = [...items];
  await Promise.all(Array.from({ length: size }, async () => {
    while (queue.length) await work(queue.shift());
  }));
}

const fresh = (i, source) => i.title && i.url && Date.now() - i.publishedAt < maxAge(source) && i.publishedAt < Date.now() + 864e5;

async function anthropic(source) {
  const sitemap = await get(source.feed);
  const newest = [...sitemap.matchAll(/<loc>(https:\/\/www\.anthropic\.com\/news\/[^<]+)<\/loc>\s*<lastmod>([^<]+)/g)]
    .sort((a, b) => b[2].localeCompare(a[2]))
    .slice(0, 8);
  const items = [];
  await pool(newest, 4, async ([, url]) => {
    try {
      const page = pageMeta(await get(url));
      items.push({ title: page.title, url: cleanUrl(url), publishedAt: page.publishedAt, excerpt: page.body || page.description, image: page.image });
    } catch (error) {
      console.warn(error.message);
    }
  });
  return items;
}

async function collect(source) {
  const items = source.name === 'Anthropic' ? await anthropic(source) : parseFeed(await get(source.feed));
  return items.filter((i) => fresh(i, source.name)).sort((a, b) => b.publishedAt - a.publishedAt).slice(0, 30);
}

async function gemini(prompt) {
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json' } }),
    signal: AbortSignal.timeout(60000),
  });
  if (!res.ok) throw new Error(`Gemini ${res.status} ${(await res.text()).slice(0, 200)}`);
  return JSON.parse((await res.json()).candidates[0].content.parts[0].text);
}

const previous = await readFile(OUT, 'utf8').then(JSON.parse).catch(() => ({ items: [] }));
const known = new Map(previous.items.map((i) => [i.id, i]));

const results = await Promise.allSettled(SOURCES.map(collect));
if (results.every((r) => r.status === 'rejected')) throw new Error('Every source failed; kept the previous feed.json');

const items = results.flatMap((result, n) => {
  const source = SOURCES[n];
  if (result.status === 'rejected') {
    console.warn(`${source.name}: ${result.reason.message}`);
    return previous.items.filter((i) => i.source === source.name && fresh({ ...i, publishedAt: Date.parse(i.publishedAt) }, source.name))
      .map((i) => ({ ...i, ai: source.ai, excerpt: '', publishedAt: Date.parse(i.publishedAt) }));
  }
  return result.value.map((i) => {
    const id = idFor(i.url);
    const old = known.get(id);
    return {
      ...i, id, source: source.name, ai: source.ai,
      image: i.image ?? old?.image ?? null,
      aiSummary: source.ai && Boolean(old?.aiSummary),
      summary: old?.summary,
      topics: topicsFor({ ...i, source: source.name }),
    };
  });
});

let others = 0;
const kept = dedupe(items)
  .sort((a, b) => b.publishedAt - a.publishedAt)
  .filter((i) => LABS.includes(i.source) || ++others <= 200);

const hasKey = Boolean(process.env.GEMINI_API_KEY);
await pool(kept.filter((i) => needsPage(i, known.get(i.id), hasKey)), 8, async (item) => {
  try {
    const page = pageMeta(await get(item.url));
    item.image ??= page.image;
    // Only AI sources get the article body; others keep what the publisher put in its feed or preview tags.
    const better = item.ai ? page.body || page.description : page.description;
    if (better.length > item.excerpt.length) item.excerpt = better;
  } catch (error) {
    console.warn(`${item.source}: ${error.message}`);
  }
});

// Known stories skip the page fetch, so keep an earlier summary that is fuller than the feed's text.
for (const item of kept) {
  if (item.aiSummary) continue;
  const current = trimWords(item.excerpt);
  if (current.length > (item.summary?.length ?? 0)) item.summary = current;
  item.summary ??= '';
}
// A headline alone is not worth a card. Hidden stories are read again on the next run.
const readable = kept.filter((i) => i.summary);

if (hasKey) await summarize(readable, gemini);
else console.log('No GEMINI_API_KEY in feed/.env: showing the feed text instead of AI summaries.');

const out = {
  generatedAt: new Date().toISOString(),
  sources: SOURCES.map(({ name, url }) => ({ name, url })),
  items: readable.map(({ id, title, summary, aiSummary, image, source, url, publishedAt, topics }) =>
    ({ id, title, summary, aiSummary, image, source, url, publishedAt: new Date(publishedAt).toISOString(), topics })),
};

await mkdir(new URL('./out/', import.meta.url), { recursive: true });
await writeFile(new URL('./out/feed.tmp', import.meta.url), JSON.stringify(out));
await rename(new URL('./out/feed.tmp', import.meta.url), OUT);

const count = (key) => readable.filter(key).length;
console.log(`${readable.length} stories from ${new Set(readable.map((i) => i.source)).size} sources; `
  + `${count((i) => i.image)} with image, ${count((i) => i.aiSummary)} AI summaries, ${count((i) => i.topics.includes('model-release'))} model releases`);
