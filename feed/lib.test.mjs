import test from 'node:test';
import assert from 'node:assert/strict';
import { dedupe, modelItems, needsPage, releaseItems, parseFeed, summarize, topicsFor, trimWords } from './lib.mjs';

test('parses RSS with CDATA and media, and Atom with rel links', () => {
  const [rss] = parseFeed('<rss><channel><item><title><![CDATA[A &amp; B]]></title><link>https://x.com/a?utm_source=r</link><pubDate>Tue, 22 Dec 2026 10:00:00 GMT</pubDate><description>&lt;p&gt;Hi&lt;/p&gt;</description><media:content url="https://x.com/i.jpg" medium="image"/></item></channel></rss>');
  assert.deepEqual([rss.title, rss.url, rss.excerpt, rss.image], ['A & B', 'https://x.com/a', 'Hi', 'https://x.com/i.jpg']);
  const [atom] = parseFeed('<feed><entry><title>T</title><link rel="self" href="https://x.com/self"/><link rel="alternate" href="https://x.com/b"/><published>2026-12-22T10:00:00Z</published><content type="html">&lt;img src="http://x.com/no.jpg"&gt;Body</content></entry></feed>');
  assert.deepEqual([atom.url, atom.image, atom.excerpt], ['https://x.com/b', null, 'Body']);
});

test('model releases are strict', () => {
  const t = (title) => topicsFor({ title, excerpt: '', source: 'The Verge' });
  assert.ok(t('OpenAI launches GPT-6 for developers').includes('model-release'));
  assert.ok(!t('Tesla launches Model Y refresh').includes('model-release'));
  assert.ok(t('Introducing GPT\u20116.2 Cyber').includes('model-release'));
  assert.ok(t('Introducing EmbeddingGemma for Biomedicine').includes('model-release'));
  assert.ok(!t('Why AI models make mistakes').includes('model-release'));
  assert.ok(!t('OpenAI Skydive already has a free, open-source alternative for Claude').includes('model-release'));
  assert.ok(t('SenseTime open-sources 4B AI model').includes('model-release'));
  assert.ok(!topicsFor({ title: 'Qwen Code Release v0.31.1', excerpt: '', source: 'Qwen Code' }).includes('model-release'));
});

test('merges the same story and keeps the first', () => {
  const item = (title, url) => ({ title, url, publishedAt: Date.now(), topics: [] });
  const out = dedupe([item('OpenAI launches GPT-6 model', 'a'), item('GPT-6 model: OpenAI launches it today', 'b'), item('Apple ships new iPad', 'c')]);
  assert.deepEqual(out.map((i) => i.url), ['a', 'c']);
});

test('non-AI sources never reach the AI, and summaries are not repeated', async () => {
  const excerpt = 'word '.repeat(30).trim();
  const items = [
    { id: '1', title: 'open', excerpt, ai: true },
    { id: '2', title: 'blocked publisher', excerpt, ai: false },
  ];
  const prompts = [];
  const ask = async (p) => (prompts.push(p), [{ id: '1', summary: 'Short.' }, { id: '2', summary: 'Nope' }]);
  await summarize(items, ask);
  await summarize(items, ask);
  assert.equal(prompts.length, 1);
  assert.ok(!prompts[0].includes('blocked publisher'));
  assert.deepEqual(items.map((i) => i.summary), ['Short.', undefined]);
  assert.equal(trimWords('a b c', 2), 'a b…');
});

test('a blank story is read again, a complete one is not', () => {
  const item = { excerpt: '', image: null, ai: false };
  assert.ok(needsPage(item, undefined, false));
  assert.ok(needsPage(item, { summary: '', image: null }, false));
  assert.ok(!needsPage(item, { summary: 'Done.', image: 'https://x.com/i.jpg' }, false));
});

test('release and model listings become readable stories', () => {
  const releases = releaseItems([{ title: 'v2.0.0-nightly', excerpt: '' }, { title: 'rust-v1.2.0', excerpt: '' }], 'Codex CLI');
  assert.deepEqual(releases.map((r) => [r.title, r.excerpt]), [['Codex CLI v1.2.0', 'New Codex CLI release.']]);
  const models = modelItems([{ id: 'o/M-1-FP8' }, { id: 'o/M-1', createdAt: '2026-01-01T00:00:00Z', pipeline_tag: 'text-generation' }], 'Lab');
  assert.deepEqual(models.map((m) => [m.title, m.url]), [['Lab publishes M-1', 'https://huggingface.co/o/M-1']]);
});

test('differently worded reports become one card that lists every site', () => {
  const item = (source, title, summary) => ({ source, title, summary, url: source + title, publishedAt: Date.now(), topics: [] });
  const out = dedupe([
    item('Engadget', 'The Netherlands bans sales of Meta smart glasses over privacy concerns', 'A Dutch court ordered Meta to stop selling its glasses.'),
    item('The Verge', 'Meta ordered to stop selling smart glasses in the Netherlands', 'A Dutch court said the glasses breach privacy law.'),
    item('Inc42', 'Five Lasercut bags funding to bolster manufacturing', 'The startup raised money for its factory.'),
    item('Apple', 'Apple patches zero-day flaw tied to targeted attacks', 'Update your iPhone.'),
    item('Bleeping', 'PaperCut servers targeted in zero-day attacks', 'Print servers are being exploited.'),
  ]);
  assert.deepEqual(out.map((i) => i.source), ['Engadget', 'Inc42', 'Apple', 'Bleeping']);
  assert.deepEqual(out[0].also.map((a) => a.source), ['The Verge']);
});
