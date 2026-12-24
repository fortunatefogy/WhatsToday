import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildVideos, CATEGORIES } from './videos.mjs';

const video = (id, extra = {}) => ({
  id,
  contentDetails: { duration: 'PT1H2M5S' },
  snippet: {
    title: `Video ${id}`, description: ' text ', channelId: id, channelTitle: 'C', publishedAt: '2026-01-01T00:00:00Z',
    liveBroadcastContent: 'none', thumbnails: { high: { url: 'https://i.ytimg.com/a.jpg' } }, ...extra,
  },
});

test('filters, limits per channel and alternates categories', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url) => {
    const { pathname, searchParams } = new URL(url);
    if (pathname.endsWith('/search')) {
      const n = CATEGORIES.findIndex((c) => c.query === searchParams.get('q'));
      return Response.json({ items: ['a', 'b', 'c', 'd', 'e'].map((x) => ({ id: { videoId: `${n}${x}` } })).concat({ id: { videoId: `${n}f` } }) });
    }
    const videos = searchParams.get('id').split(',').map((id) => video(id));
    videos[1].snippet.title = 'Huge GIVEAWAY';
    videos[2].snippet.defaultAudioLanguage = 'hi';
    videos[5].status = { embeddable: false };
    videos[3].snippet.channelId = videos[4].snippet.channelId = videos[0].snippet.channelId;
    return Response.json({ items: videos.reverse() });
  });

  const { items, partial } = await buildVideos('key');
  assert.deepEqual(items.slice(0, 6).map((i) => i.id), ['0a', '1a', '2a', '3a', '4a', '0d']);
  assert.equal(items.length, 10);
  assert.equal(items[0].duration, '1:02:05');
  assert.equal(items[0].summary, 'text');
  assert.equal(partial, false);
});

test('throws when every search fails', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response('', { status: 403 }));
  await assert.rejects(buildVideos('key'), /403/);
});
