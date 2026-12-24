# WhatsToday: plan

Status: phases 1 to 3 built (app not yet tested on a phone). Researched 2026-12-24.

**Goal:** open the app, swipe up and down through global tech news. Each card has an image, a headline and a brief summary, with AI model releases easy to spot.

**Assumed (correct me if wrong):** personal, non-commercial use; React Native with Expo; Android first; English; zero running cost.

## 1. The card

```
+---------------------------+
|                           |
|       article image       |
|                           |
|  [Model release]          |
+---------------------------+
|  Headline, two lines max  |
|                           |
|  Brief summary, up to 60  |
|  words.                   |
|                           |
|  OpenAI · 3h ago · AI     |
|  summary                  |
|                           |
|  Read full   Save  Share  |
+---------------------------+
   swipe up = next story
   swipe down = previous
```

## 2. Similar projects

| Project | Stars | Licence | Use it for |
|---|---|---|---|
| [NewsDigest](https://github.com/trongnguyen24/NewsDigest) | 17 | None found | Closest pipeline: RSS, HN, Gemini summaries, PWA. Ideas only, no code copying |
| [frankzch/ai-news-brief](https://github.com/frankzch/ai-news-brief) | 60 | MIT | Source list and dedup ideas. Needs PostgreSQL, too heavy to fork |
| [flyryan/ai-news-aggregator](https://github.com/flyryan/ai-news-aggregator) | 40 | Apache-2.0 | Source list and pipeline ideas |
| [SuYxh/ai-news-aggregator](https://github.com/SuYxh/ai-news-aggregator) | 359 | README says MIT, no LICENSE file | Proves the "scheduled GitHub Action to JSON" design. Ideas only |
| [Inshorts-Clone (Flutter)](https://github.com/imSanjaySoni/Inshorts-Clone-The-News-App) | 208 | MIT | Card UI, share as image, offline. Last pushed 2021, so reference only |
| [inshorts-clone (React Native)](https://github.com/Gopalakrishnan-V/inshorts-clone) | 23 | None found | React Native card swipe. Last pushed 2023. Ideas only |
| [wikitok](https://github.com/IsaacGemal/wikitok) | 1325 | MIT | TikTok-style vertical scroll feel |

Avoid `inshorts_flutter`: it uses Inshorts' private API.

**Existing apps**

- **Inshorts:** 60-word cards with a link to the original. Reviews complain about ads and bias.
- **Particle:** merges many outlets into one story. Criticised because bullets are not linked to their source.
- **Perplexity Discover:** topic picking plus short summaries.
- **Artifact:** closed in 2024. The founders said the market was too small; commentators also blamed too many added features. Lesson: keep the scope tight.

## 3. News sources, tested 2026-12-24

"Feed image" is how many feed items carry an image. The page-image fallback (`og:image`) was checked on one article per source.

### Group A: summarise with AI

No AI-bot block found in `robots.txt`. That is not the same as permission, see Risks.

| Source | Feed | Newest item | Feed image | Page image |
|---|---|---|---|---|
| OpenAI | `openai.com/news/rss.xml` | 29h | 0 of 1492 | yes |
| Anthropic | No RSS at the URL tried. `anthropic.com/sitemap.xml` lists 291 news URLs | n/a | n/a | not checked |
| Google DeepMind | `deepmind.google/blog/rss.xml` | 39h | 52 of 100 | yes |
| Google AI | `blog.google/technology/ai/rss/` | 61h | 20 of 20 | yes |
| Hugging Face | `huggingface.co/blog/feed.xml` | 59h | 0 of 100 | yes |
| NVIDIA | `blogs.nvidia.com/feed/` | 156h | 17 of 18 | yes |
| Microsoft | `blogs.microsoft.com/feed/` | 377h | 5 of 10 | yes |
| GitHub | `github.blog/feed/` | 37h | 5 of 10 | yes |
| Engadget | `www.engadget.com/rss.xml` | 8h | 20 of 20 | yes |
| TechNode (China) | `technode.com/feed/` | 2h | 1998 of 2000 | yes |

### Group B: show the publisher's own feed text, never send it to AI

All but Ars block at least one major AI bot. Ars returned 405 for `robots.txt`, so it is unknown and treated the same.

| Source | Feed | Newest item | Feed image | Page image |
|---|---|---|---|---|
| TechCrunch | `techcrunch.com/feed/` | 7h | 0 of 20 | yes |
| The Verge | `www.theverge.com/rss/index.xml` | 7h | 10 of 10 | yes |
| Wired | `www.wired.com/feed/rss` | 17h | 50 of 50 | yes |
| Ars Technica | `feeds.arstechnica.com/arstechnica/index` | 6h | 20 of 20 | blocked (405) |
| MIT Tech Review | `www.technologyreview.com/feed/` | 12h | 5 of 10 | yes |
| BBC Technology | `feeds.bbci.co.uk/news/technology/rss.xml` | 5h | 21 of 21 | yes |
| Rest of World (global) | `restofworld.org/feed/latest/` | 18h | 12 of 12 | yes |
| YourStory (India) | `yourstory.com/feed` | under 1h | 20 of 20 | yes |
| Inc42 (India) | `inc42.com/feed/` | 2h | 24 of 24 | yes |
| Sifted (Europe) | `sifted.eu/feed` | 19h | 0 of 24 | yes |

### Not using

| Source | Why |
|---|---|
| The Guardian | `robots.txt` text forbids LLM and commercial use |
| The Register | `robots.txt` blocks unlisted bots |
| VentureBeat | Returned 429 twice |
| GDELT | Timed out |
| NewsAPI, GNews | Reported free tiers are delayed (24h and 12h) and non-commercial |

Hacker News (`hn.algolia.com/api/v1/search?tags=front_page`) works and needs no key. Use it later as a "trending" signal: it has no images or summaries.

## 4. Features

**Version 1**

1. Full-screen vertical swipe cards
2. Topic chips: All, Model releases, AI, Startups, Gadgets
3. Duplicate stories merged into one card
4. Read full article, save, share
5. Works offline with the last feed; light theme from the Stitch design

**Later, in this order**

1. Push alert for major model releases
2. "Trending" badge from Hacker News
3. "Also covered by" list on merged stories
4. Mute a source or topic
5. Hindi or other languages

**Skipping:** login, comments, chatbot, ML personalisation. None is needed to swipe through news.

## 5. Approaches

| | How | Cost | Verdict |
|---|---|---|---|
| **A** | Hourly GitHub Action runs one Node script, publishes `feed.json`, React Native app reads it | Free on a public repo | **Recommended** |
| B | Cloudflare Workers + D1 database | Free tier | 10 ms CPU limit per run is a poor fit for parsing 2000-item feeds |
| C | App reads RSS directly | Free | An AI key inside an app can be stolen; every phone repeats the work |

```
RSS feeds + Anthropic sitemap
        |
GitHub Action (hourly)
  fetch -> drop old -> drop already seen -> find image
  -> merge duplicates -> AI summary (Group A only)
        |
feed.json on GitHub Pages
        |
React Native app (cached on phone)
```

**Rules for the script**

- Keep 3 days (7 for AI labs), at most 30 items per source and 200 overall plus lab posts.
- Load the previous `feed.json` first, so nothing is summarised twice.
- One failing source never stops the rest. If all fail, keep the old file.
- Merge duplicates by headline word overlap. This needs no AI, so Group B headlines stay out of it.
- Assign topics by keyword and source.
- Summarise 10 to 20 items per AI call. At one or two calls an hour that is 24 to 48 a day, below the lowest reported free limit of 100. If a call fails, show the feed's own text.
- Image order: feed image, page image, branded placeholder.
- Accept only `https` links and images; strip HTML from feed text.
- The Gemini key lives in GitHub Actions secrets, never in the app or repo.

**One item in `feed.json`**

```json
{
  "id": "hash of url",
  "title": "...",
  "summary": "...",
  "aiSummary": true,
  "image": "https://...",
  "source": "OpenAI",
  "url": "https://...",
  "publishedAt": "2026-12-23T10:00:00Z",
  "topics": ["model-release", "ai"]
}
```

## App stack

| Need | Use |
|---|---|
| Project | Expo with TypeScript, tested on your phone with Expo Go |
| Vertical swipe | Built-in `FlatList` with paging |
| Images | `expo-image` (caching and placeholder) |
| Saved stories and offline feed | `@react-native-async-storage/async-storage` |
| Share | Built-in `Share` |
| Read full article | `expo-web-browser` |
| Push alerts (later) | `expo-notifications`; needs a development build, not Expo Go |

## 6. Build phases

| Phase | Build | Done when |
|---|---|---|
| 1. Feed script | `feed/build.mjs` run locally, plus one test file | 15+ sources present, no duplicate URLs, every item has a title, link and image or placeholder. A second run makes no AI call for items already summarised |
| 2. App | Expo app: paged `FlatList`, chips, save, share, cache | Swipes smoothly on a real phone; opens in airplane mode with the last feed |
| 3. Automation | Hourly Action, GitHub Pages | New stories appear in the app with your PC switched off |
| 4. Polish | Icon, image preloading, empty and error states | A week of daily use without a broken card |

You provide: a free Gemini API key (Phase 1) and a public GitHub repo (Phase 3).

## 7. Risks

- **Rights:** feeds being public does not grant republishing or AI-summary rights. Read each source's terms before sharing the app. Every card must name and link its source.
- **Going public or commercial changes the plan:** GitHub Pages is not meant for running a business, and Google Play requires news aggregators to declare themselves and show sources and contact details.
- **AI mistakes:** a summary can be wrong. Label it and keep the original one tap away.
- **Free tier can change:** Gemini free use is not guaranteed, and Google may use free-tier content to improve its products.

**Not verified:** Gemini's exact daily limit (check AI Studio), whether GitHub still pauses schedules after 60 quiet days, how punctual hourly runs are, and a reported May 2026 Google Play deadline.

## Sources

- [GitHub Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions), [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
- [Gemini pricing](https://ai.google.dev/gemini-api/docs/pricing), [Gemini rate limits](https://ai.google.dev/gemini-api/docs/rate-limits), [free-tier guide with the 100/day figure](https://neuraplus-ai.github.io/blog/gemini-api-free-tier.html)
- [Cloudflare Workers limits](https://developers.cloudflare.com/workers/platform/limits/)
- [News API comparison](https://parallel.ai/articles/best-free-news-api)
- [Google Play news policy](https://support.google.com/googleplay/android-developer/answer/9935326)
- [Inshorts](https://apps.apple.com/us/app/inshorts/id892146527), [Particle](https://techcrunch.com/2024/11/12/particle-launches-an-ai-news-app-to-help-publishers-instead-of-just-stealing-their-work), [Artifact shutdown](https://medium.com/artifact-news/shutting-down-artifact-1e70de46d419)
