import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { buildFeed } from './pipeline.mjs';

const OUT = new URL('./out/feed.json', import.meta.url);
try { process.loadEnvFile(new URL('./.env', import.meta.url)); } catch {}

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
const hasKey = Boolean(process.env.GEMINI_API_KEY);
if (!hasKey) console.log('No GEMINI_API_KEY in feed/.env: showing the feed text instead of AI summaries.');
const out = await buildFeed(previous, { ask: hasKey ? gemini : undefined });

await mkdir(new URL('./out/', import.meta.url), { recursive: true });
await writeFile(new URL('./out/feed.tmp', import.meta.url), JSON.stringify(out));
await rename(new URL('./out/feed.tmp', import.meta.url), OUT);

const count = (key) => out.items.filter(key).length;
console.log(`${out.items.length} stories from ${new Set(out.items.map((i) => i.source)).size} sources; `
  + `${count((i) => i.image)} with image, ${count((i) => i.aiSummary)} AI summaries, ${count((i) => i.topics.includes('model-release'))} model releases`);
