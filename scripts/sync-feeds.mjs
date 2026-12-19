#!/usr/bin/env node
/**
 * Break Atlas Multi-Source Breaking News & RSS Aggregator
 * Fetches real, live public RSS/Atom feeds across federations, YouTube channels,
 * independent breaking journalism, battle series, and hip-hop cultural centers,
 * filters for Breaking/Hip-Hop relevance, and outputs:
 *   - public/live-feed.json  (consumed instantaneously by the Break Atlas Live Feed)
 *   - public/rss.xml         (valid RSS 2.0 syndication feed for external RSS readers)
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const SOURCES = [
  {
    key: 'wdsf',
    name: 'WDSF Breaking Newsroom',
    sourceType: 'Federation',
    category: 'Results',
    rssUrl: 'https://www.worlddancesport.org/News/Rss',
    website: 'https://www.worlddancesport.org/News?filter=breaking',
    instagram: '@_breakingforgold',
    defaultImage: '/media/photos/battle-wdsf.jpg',
    keywordFilter: /\b(breaking|b-boy|b-girl|bboy|bgirl|hip-hop|hip hop|shigekix|phil wizard|breaking for gold|cypher)\b/i,
  },
  {
    key: 'redbull',
    name: 'Red Bull BC One YouTube',
    sourceType: 'Video',
    category: 'Video',
    rssUrl: 'https://www.youtube.com/feeds/videos.xml?channel_id=UC9oEzPGZiTE692KucAsTY1g',
    website: 'https://www.redbull.com/int-en/event-series/bc-one',
    youtube: 'https://www.youtube.com/@RedBullBCOne',
    instagram: '@redbullbcone',
    defaultImage: '/media/photos/battle-bcone.jpg',
  },
  {
    key: 'stance',
    name: 'Stance Elements YouTube',
    sourceType: 'Video',
    category: 'Video',
    rssUrl: 'https://www.youtube.com/feeds/videos.xml?user=stanceelements',
    website: 'https://www.youtube.com/@stanceelements',
    youtube: 'https://www.youtube.com/@stanceelements',
    instagram: '@stanceelements',
    defaultImage: '/media/photos/battle-taipei.jpg',
  },
  {
    key: 'dancemogul',
    name: 'Dance Mogul Magazine',
    sourceType: 'Journalism',
    category: 'Culture',
    rssUrl: 'https://www.dancemogul.com/feed/',
    website: 'https://www.dancemogul.com/',
    instagram: '@dancemogulmagazine',
    defaultImage: '/media/photos/battle-cypher-nyc.jpg',
  },
  {
    key: 'laplace',
    name: 'La Place Paris — Hip-Hop Center',
    sourceType: 'Cultural Hub',
    category: 'Culture',
    rssUrl: 'https://laplace-paris.com/feed/',
    website: 'https://laplace-paris.com/',
    instagram: '@laplacehiphop',
    defaultImage: '/media/photos/venue-chatelet-paris.jpg',
  },
  {
    key: 'undisputed',
    name: 'Undisputed Masters Series',
    sourceType: 'Battle Series',
    category: 'Announcement',
    rssUrl: 'https://undisputedmasters.com/feed/',
    website: 'https://undisputedmasters.com/',
    registrationUrl: 'https://and8.dance/en/events',
    instagram: '@undisputedmasters',
    defaultImage: '/media/photos/battle-undisputed.jpg',
  },
];

function decodeEntities(str) {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;|&#038;|&#38;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&#39;|&apos;/g, "'")
    .replace(/&#8217;/g, '’')
    .replace(/&#8211;/g, '–')
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getTag(block, tag) {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const m = block.match(re);
  return m ? decodeEntities(m[1]) : '';
}

function getAttr(block, tag, attr) {
  const re = new RegExp(`<${tag}[^>]*\\s${attr}="([^"]+)"`, 'i');
  const m = block.match(re);
  return m ? m[1] : '';
}

function extractYoutubeThumb(url) {
  const m =
    url.match(/[?&]v=([A-Za-z0-9_-]{11})/) ||
    url.match(/youtube\.com\/shorts\/([A-Za-z0-9_-]{11})/) ||
    url.match(/youtu\.be\/([A-Za-z0-9_-]{11})/);
  return m ? `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg` : '';
}

function parseXmlFeed(xml, source) {
  const isAtom = /<entry[\s>]/i.test(xml);
  const blocks = isAtom
    ? [...xml.matchAll(/<entry[\s>][\s\S]*?<\/entry>/gi)].map((m) => m[0])
    : [...xml.matchAll(/<item[\s>][\s\S]*?<\/item>/gi)].map((m) => m[0]);

  const items = [];
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    const title = getTag(block, 'title');
    if (!title) continue;

    let url = isAtom
      ? getAttr(block, 'link', 'href') || getTag(block, 'link')
      : getTag(block, 'link');
    if (!url) url = source.website;

    const rawDesc =
      getTag(block, 'media:description') ||
      getTag(block, 'description') ||
      getTag(block, 'summary') ||
      getTag(block, 'content');

    if (source.keywordFilter && !source.keywordFilter.test(title)) {
      continue;
    }

    const rawDate =
      getTag(block, 'published') ||
      getTag(block, 'pubDate') ||
      getTag(block, 'updated') ||
      getTag(block, 'dc:date');
    const parsedDate = rawDate ? new Date(rawDate) : new Date();
    const publishedAt = Number.isNaN(parsedDate.getTime())
      ? new Date().toISOString()
      : parsedDate.toISOString();

    const mediaThumb =
      getAttr(block, 'media:thumbnail', 'url') ||
      getAttr(block, 'enclosure', 'url') ||
      extractYoutubeThumb(url) ||
      source.defaultImage;

    const summary =
      rawDesc.length > 210
        ? `${rawDesc.slice(0, 207)}...`
        : rawDesc || `Latest official update published by ${source.name}.`;

    items.push({
      id: `sync-${source.key}-${i}-${Buffer.from(url).toString('base64url').slice(-14)}`,
      title,
      summary,
      url,
      source: source.name,
      sourceKey: source.key,
      sourceType: source.sourceType,
      category: source.category,
      publishedAt,
      image: mediaThumb,
      website: source.website,
      youtube: source.youtube || (url.includes('youtube.com') ? url : undefined),
      registrationUrl: source.registrationUrl,
      instagram: source.instagram,
    });

    if (items.length >= 6) break;
  }

  return items;
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildRssXml(articles) {
  const itemsXml = articles
    .slice(0, 25)
    .map((a) => {
      const pubDate = new Date(a.publishedAt).toUTCString();
      return `    <item>
      <title>${escapeXml(a.title)}</title>
      <link>${escapeXml(a.url)}</link>
      <guid isPermaLink="false">${escapeXml(a.id)}</guid>
      <pubDate>${pubDate}</pubDate>
      <category>${escapeXml(a.category)}</category>
      <source url="${escapeXml(a.website || a.url)}">${escapeXml(a.source)}</source>
      <description>${escapeXml(a.summary)}</description>
    </item>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Break Atlas — Worldwide Breaking News, Battles &amp; Cyphers</title>
    <link>https://github.com/HHDC-PARIS/break-atlas</link>
    <atom:link href="https://break-atlas.web.app/rss.xml" rel="self" type="application/rss+xml" />
    <description>Multi-source live breaking news, WDSF federation results, Red Bull BC One, Stance Elements, Undisputed Masters, Dance Mogul Magazine, and and8.dance 2026–2027 battle updates.</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${itemsXml}
  </channel>
</rss>
`;
}

async function main() {
  const allLive = [];
  const sourceStats = [];

  for (const source of SOURCES) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(source.rssUrl, {
        headers: { 'User-Agent': 'BreakAtlas/2.0 (+https://github.com/HHDC-PARIS/break-atlas)' },
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!res.ok) {
        sourceStats.push({ key: source.key, status: res.status, count: 0 });
        continue;
      }
      const xml = await res.text();
      const parsed = parseXmlFeed(xml, source);
      allLive.push(...parsed);
      sourceStats.push({ key: source.key, status: res.status, count: parsed.length });
    } catch (err) {
      sourceStats.push({ key: source.key, status: 'error', error: err.message, count: 0 });
    }
  }

  allLive.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  const publicDir = path.resolve(process.cwd(), 'public');
  const feedMediaDir = path.join(publicDir, 'media', 'feed');
  const dataDir = path.resolve(process.cwd(), 'src', 'data');
  await fs.mkdir(feedMediaDir, { recursive: true });
  await fs.mkdir(dataDir, { recursive: true });

  const defaultBySource = new Map(SOURCES.map((s) => [s.key, s.defaultImage]));
  for (const item of allLive) {
    if (!item.image || !item.image.startsWith('http')) continue;
    const safeName = `${item.id.replace(/[^a-z0-9_-]/gi, '')}.jpg`;
    const localPath = path.join(feedMediaDir, safeName);
    const publicPath = `/media/feed/${safeName}`;
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      const imgRes = await fetch(item.image, {
        headers: { 'User-Agent': 'BreakAtlas/2.0 (+https://github.com/HHDC-PARIS/break-atlas)' },
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (imgRes.ok) {
        const buf = Buffer.from(await imgRes.arrayBuffer());
        if (buf.length > 500) {
          await fs.writeFile(localPath, buf);
          item.image = publicPath;
          continue;
        }
      }
      item.image = defaultBySource.get(item.sourceKey) || '/media/photos/battle-bcone.jpg';
    } catch {
      item.image = defaultBySource.get(item.sourceKey) || '/media/photos/battle-bcone.jpg';
    }
  }

  const payload = {
    syncedAt: new Date().toISOString(),
    sourcesChecked: SOURCES.length,
    sourcesActive: sourceStats.filter((s) => s.count > 0).length,
    sourceStats,
    items: allLive,
  };

  const serialized = JSON.stringify(payload, null, 2);
  await fs.writeFile(path.join(publicDir, 'live-feed.json'), serialized, 'utf8');
  await fs.writeFile(path.join(dataDir, 'liveFeedSnapshot.json'), serialized, 'utf8');
  await fs.writeFile(path.join(publicDir, 'rss.xml'), buildRssXml(allLive), 'utf8');

  console.log('Break Atlas Live RSS Sync Complete:');
  console.table(sourceStats);
  console.log(`Saved ${allLive.length} live breaking articles with local thumbnails to src/data/liveFeedSnapshot.json, public/live-feed.json & public/rss.xml`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
