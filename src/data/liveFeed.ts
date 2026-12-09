import type { FeedArticle } from '../types';

export interface RssFeedSource {
  key: FeedArticle['sourceKey'];
  name: string;
  rssUrl: string;
  siteUrl: string;
  instagram: string;
  category: FeedArticle['category'];
}

export const RSS_SOURCES: RssFeedSource[] = [
  {
    key: 'wdsf',
    name: 'WDSF Breaking News',
    rssUrl: 'https://www.worlddancesport.org/News/Rss',
    siteUrl: 'https://www.worlddancesport.org/News?filter=breaking',
    instagram: '@_breakingforgold',
    category: 'Results',
  },
  {
    key: 'redbull',
    name: 'Red Bull BC One YouTube',
    rssUrl: 'https://www.youtube.com/feeds/videos.xml?channel_id=UC9oEzPGZiTE692KucAsTY1g',
    siteUrl: 'https://www.youtube.com/@RedBullBCOne',
    instagram: '@redbullbcone',
    category: 'Video',
  },
  {
    key: 'stance',
    name: 'Stance Elements YouTube',
    rssUrl: 'https://www.youtube.com/feeds/videos.xml?user=stanceelements',
    siteUrl: 'https://www.youtube.com/@stanceelements',
    instagram: '@stanceelements',
    category: 'Video',
  },
  {
    key: 'undisputed',
    name: 'Undisputed Masters',
    rssUrl: 'https://undisputedmasters.com/feed/',
    siteUrl: 'https://undisputedmasters.com',
    instagram: '@undisputedmasters',
    category: 'Announcement',
  },
];

/**
 * Curated real-world December 2026 & 2027 breaking dispatches
 * serving as immediate Live Wire content and offline fallback when external RSS proxies are unavailable.
 */
export const CURATED_LIVE_FEED: FeedArticle[] = [
  {
    id: 'wire-wdsf-paris-2026',
    title: 'Grand Finale in Paris: Shigekix Defends Breaking World Title at Adidas Arena',
    summary:
      'The 2026 WDSF World Championships Breaking & Hip-Hop Freestyle wrapped up at Paris’s Adidas Arena (Dec 4–6, 2026) with Shigekix defending gold alongside standout runs from B-Girl Royal and Rubix.',
    url: 'https://www.worlddancesport.org/News/wdsf-world-championships-paris-2026-finale-rubix-shigekix-recap-3982',
    source: 'WDSF Breaking News',
    sourceKey: 'wdsf',
    category: 'Results',
    publishedAt: '2026-12-07T18:00:00Z',
    image: 'https://i.ytimg.com/vi/O--lb2uPMHc/hqdefault.jpg',
    instagram: '@_breakingforgold',
  },
  {
    id: 'wire-bcone-2027-sa',
    title: 'Official: Red Bull BC One World Final 2027 Heads to South Africa on October 23',
    summary:
      'Following a sold-out Toronto 2026 World Final (Syssy vs India B-Girl Final & breakout Hiro10 run), Red Bull BC One officially confirmed South Africa as host of the 2027 World Final.',
    url: 'https://www.redbull.com/us-en/event-series/bc-one',
    source: 'Break Atlas Wire',
    sourceKey: 'redbull',
    category: 'Announcement',
    publishedAt: '2026-12-05T15:30:00Z',
    image: 'https://i.ytimg.com/vi/KfYkTusPn_I/hqdefault.jpg',
    instagram: '@redbullbcone',
  },
  {
    id: 'wire-bcone-toronto-final',
    title: 'Watch Full Replay: Syssy vs India — B-Girl Final | Red Bull BC One Toronto 2026',
    summary:
      'Relive the electric B-Girl World Final between France’s B-Girl Syssy and the Netherlands’ B-Girl India from Toronto 2026, plus Top 8 highlights from Hiro10, Issin, and Emma.',
    url: 'https://www.youtube.com/watch?v=E87bJMeKfx8',
    source: 'Red Bull BC One YouTube',
    sourceKey: 'redbull',
    category: 'Video',
    publishedAt: '2026-12-07T12:00:00Z',
    image: 'https://i.ytimg.com/vi/KfYkTusPn_I/hqdefault.jpg',
    instagram: '@redbullbcone',
  },
  {
    id: 'wire-taipei-2026',
    title: 'Taipei B-Boy City 2026: The Ruggeds vs Body Carnival Crew Final & Raion Solo Win',
    summary:
      'Stance dropped full footage from Taipei B-Boy City 2026 featuring an instant-classic Crew Final between The Ruggeds and Kyoto’s Body Carnival plus B-Boy Raion’s solo trophy run.',
    url: 'https://www.youtube.com/watch?v=3BHOC5IAhY4',
    source: 'Stance Elements YouTube',
    sourceKey: 'stance',
    category: 'Video',
    publishedAt: '2026-11-28T10:00:00Z',
    image: 'https://i.ytimg.com/vi/3BHOC5IAhY4/hqdefault.jpg',
    instagram: '@taipeibboycity',
  },
  {
    id: 'wire-ibe-2027-dates',
    title: 'Save the Date: The Notorious IBE 2027 Confirmed for August 6–8 in Heerlen',
    summary:
      'The Notorious IBE officially locked in August 6–8, 2027 in Heerlen, Netherlands, featuring outdoor city-center cyphers, conceptual battles, and the Undisputed Masters qualifier.',
    url: 'https://www.thenotoriousibe.com/savethedate/',
    source: 'Break Atlas Wire',
    sourceKey: 'wire',
    category: 'Announcement',
    publishedAt: '2026-11-22T09:00:00Z',
    image: 'https://www.thenotoriousibe.com/wp-content/uploads/2026/08/1-Remember-The-Time-VIBE-IBE-2026-Credits-@scottakoz-1000x667.jpg',
    instagram: '@thenotoriousibe',
  },
  {
    id: 'wire-outbreak-2027',
    title: 'Outbreak Europe 2027 (The Legits Blast) Set for July 18–25 in Banská Bystrica',
    summary:
      'International Outbreak Europe 2026/2027 Qualifiers are underway across Europe, Asia, and the Americas leading into 8 days of battles, Rep Your Country, and cyphers in Slovakia.',
    url: 'https://www.thelegitsblast.com/outbreak-europe/qualifiers',
    source: 'Break Atlas Wire',
    sourceKey: 'wire',
    category: 'Announcement',
    publishedAt: '2026-11-18T14:00:00Z',
    image: 'https://www.thelegitsblast.com/media/outbreak/outbreak-2026-3.jpeg',
    instagram: '@outbreakeurope',
  },
  {
    id: 'wire-undisputed-tokyo',
    title: 'Season 2026–2027 Undisputed Masters: Road Through Kyoto, IBE, São Paulo & Accra',
    summary:
      'Top breaking champions from regional qualifiers across four continents are locking in spots for the FUJIFILM instax™ Undisputed Masters World Final in Tokyo.',
    url: 'https://undisputedmasters.com/newsroom/',
    source: 'Undisputed Masters',
    sourceKey: 'undisputed',
    category: 'Announcement',
    publishedAt: '2026-11-21T11:00:00Z',
    image: 'https://undisputedmasters.com/wp-content/uploads/2023/02/Hiro10.jpg',
    instagram: '@undisputedmasters',
  },
  {
    id: 'wire-laplace-10yr',
    title: 'La Place Paris Celebrates 10 Years Under the Canopée des Halles',
    summary:
      'Paris’s dedicated hip-hop cultural center marked its 10th anniversary with ten days of battles, open training labs, DJ showcases, and breaking exhibitions in central Paris.',
    url: 'https://laplace-paris.com/',
    source: 'Break Atlas Wire',
    sourceKey: 'wire',
    category: 'Culture',
    publishedAt: '2026-10-15T16:00:00Z',
    image: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=960&q=80',
    instagram: '@laplacehiphop',
  },
  {
    id: 'wire-unbreakable-2026',
    title: 'Unbreakable Moves to the Coast: Highlights from UB21 in Oostende, Belgium',
    summary:
      'Celebrating its new coastal chapter in Oostende, Unbreakable delivered stacked Crew vs Crew finals and B-Boy/B-Girl brackets featuring Hiro10, Tiro, and From DownTown.',
    url: 'https://unbreakable.be/',
    source: 'Break Atlas Wire',
    sourceKey: 'wire',
    category: 'Results',
    publishedAt: '2026-09-09T13:00:00Z',
    image: 'https://i.ytimg.com/vi/WjkuyyZDSR4/hqdefault.jpg',
    instagram: '@unbreakable_breaking_champs',
  },
];
