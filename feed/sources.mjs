const s = (name, url, feed, ai = false) => ({ name, url, feed, ai });

// ai: true only where robots.txt showed no AI-bot block (see PLAN.md, section 3).
export const SOURCES = [
  s('OpenAI', 'https://openai.com/news/', 'https://openai.com/news/rss.xml', true),
  s('Anthropic', 'https://www.anthropic.com/news', 'https://www.anthropic.com/sitemap.xml', true),
  s('Google DeepMind', 'https://deepmind.google/blog/', 'https://deepmind.google/blog/rss.xml', true),
  s('Google AI', 'https://blog.google/technology/ai/', 'https://blog.google/technology/ai/rss/', true),
  s('Hugging Face', 'https://huggingface.co/blog', 'https://huggingface.co/blog/feed.xml', true),
  s('NVIDIA', 'https://blogs.nvidia.com', 'https://blogs.nvidia.com/feed/', true),
  s('Microsoft', 'https://blogs.microsoft.com', 'https://blogs.microsoft.com/feed/', true),
  s('GitHub', 'https://github.blog', 'https://github.blog/feed/', true),
  s('Engadget', 'https://www.engadget.com', 'https://www.engadget.com/rss.xml', true),
  s('TechNode', 'https://technode.com', 'https://technode.com/feed/', true),
  s('TechCrunch', 'https://techcrunch.com', 'https://techcrunch.com/feed/'),
  s('The Verge', 'https://www.theverge.com', 'https://www.theverge.com/rss/index.xml'),
  s('Wired', 'https://www.wired.com', 'https://www.wired.com/feed/rss'),
  s('Ars Technica', 'https://arstechnica.com', 'https://feeds.arstechnica.com/arstechnica/index'),
  s('MIT Technology Review', 'https://www.technologyreview.com', 'https://www.technologyreview.com/feed/'),
  s('BBC Technology', 'https://www.bbc.co.uk/news/technology', 'https://feeds.bbci.co.uk/news/technology/rss.xml'),
  s('Rest of World', 'https://restofworld.org', 'https://restofworld.org/feed/latest/'),
  s('YourStory', 'https://yourstory.com', 'https://yourstory.com/feed'),
  s('Inc42', 'https://inc42.com', 'https://inc42.com/feed/'),
  s('Sifted', 'https://sifted.eu', 'https://sifted.eu/feed'),
];
