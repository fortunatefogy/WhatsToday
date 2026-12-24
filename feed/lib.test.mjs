import test from 'node:test';
import assert from 'node:assert/strict';
import { dedupe, needsPage, parseFeed, summarize, topicsFor, trimWords } from './lib.mjs';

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
