import { buildVideos } from '../videos.mjs';

let last;

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) return res.status(503).json({ error: 'No YouTube key' });
  try {
    const { partial, ...feed } = await buildVideos(key);
    last = feed;
    // One search per category costs quota, so the CDN keeps the list for hours.
    res.setHeader('Cache-Control', `public, max-age=0, s-maxage=${partial ? 900 : 21600}`);
    res.status(200).json(feed);
  } catch (error) {
    console.error(error.message);
    if (!last) return res.status(502).json({ error: 'Video search failed' });
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=900');
    res.status(200).json(last);
  }
}
