import type { FeedArticle, FeedSourceKey, FeedSourceType } from '../types';

export interface RssFeedSource {
  key: FeedSourceKey;
  name: string;
  sourceType: FeedSourceType;
  rssUrl: string;
  siteUrl: string;
  youtube?: string;
  instagram?: string;
  category: FeedArticle['category'];
  description: string;
}

export interface PublicBreakingPortal {
  name: string;
  type: 'Brackets & Registration' | 'World Rankings' | 'Global Calendar' | 'Livestream & Archive' | 'Official Festival';
  url: string;
  youtube?: string;
  instagram?: string;
  description: string;
}

/**
 * Verified HTTP 200 public RSS & Atom syndication feeds across federations,
 * video broadcasters, independent breaking journalism, battle series, and cultural hubs.
 */
export const RSS_SOURCES: RssFeedSource[] = [
  {
    key: 'wdsf',
    name: 'WDSF Breaking Newsroom',
    sourceType: 'Federation',
    rssUrl: 'https://www.worlddancesport.org/News/Rss',
    siteUrl: 'https://www.worlddancesport.org/News?filter=breaking',
    instagram: '@_breakingforgold',
    category: 'Results',
    description: 'Official World DanceSport Federation results, World Series standings, and championship recaps.',
  },
  {
    key: 'redbull',
    name: 'Red Bull BC One YouTube',
    sourceType: 'Video',
    rssUrl: 'https://www.youtube.com/feeds/videos.xml?channel_id=UC9oEzPGZiTE692KucAsTY1g',
    siteUrl: 'https://www.redbull.com/int-en/event-series/bc-one',
    youtube: 'https://www.youtube.com/@RedBullBCOne',
    instagram: '@redbullbcone',
    category: 'Video',
    description: 'Full 1v1 World Final replays, Last Chance Cyphers, and regional cypher highlights.',
  },
  {
    key: 'stance',
    name: 'Stance Elements YouTube',
    sourceType: 'Video',
    rssUrl: 'https://www.youtube.com/feeds/videos.xml?user=stanceelements',
    siteUrl: 'https://www.youtube.com/@stanceelements',
    youtube: 'https://www.youtube.com/@stanceelements',
    instagram: '@stanceelements',
    category: 'Video',
    description: 'Independent global breaking media filming crew battles, Taipei B-Boy City, and street cyphers.',
  },
  {
    key: 'dancemogul',
    name: 'Dance Mogul Magazine',
    sourceType: 'Journalism',
    rssUrl: 'https://www.dancemogul.com/feed/',
    siteUrl: 'https://www.dancemogul.com/',
    instagram: '@dancemogulmagazine',
    category: 'Culture',
    description: 'In-depth breaking journalism, breaker profiles, tournament breakdowns, and hip-hop dance history.',
  },
  {
    key: 'undisputed',
    name: 'Undisputed Masters Series',
    sourceType: 'Battle Series',
    rssUrl: 'https://undisputedmasters.com/feed/',
    siteUrl: 'https://undisputedmasters.com/',
    instagram: '@undisputedmasters',
    category: 'Announcement',
    description: 'FUJIFILM instax™ Undisputed Masters qualifiers (Kyoto, IBE, Accra) and São Paulo 2027 World Final news.',
  },
  {
    key: 'laplace',
    name: 'La Place Paris — Hip-Hop Center',
    sourceType: 'Cultural Hub',
    rssUrl: 'https://laplace-paris.com/feed/',
    siteUrl: 'https://laplace-paris.com/',
    instagram: '@laplacehiphop',
    category: 'Culture',
    description: 'Paris’s flagship hip-hop cultural center covering battles, open training labs, and residencies.',
  },
];

/**
 * Authoritative public breaking portals, live bracket engines, world rankings,
 * and official event websites referenced across Break Atlas.
 */
export const PUBLIC_BREAKING_PORTALS: PublicBreakingPortal[] = [
  {
    name: 'and8.dance — Global Battle Brackets',
    type: 'Brackets & Registration',
    url: 'https://and8.dance/en/events',
    instagram: '@and8_dance',
    description: 'Official competitor registration, live Trivium/knockout judging brackets, and battle calendars worldwide.',
  },
  {
    name: 'Breaking-Calendar.com',
    type: 'Global Calendar',
    url: 'https://breaking-calendar.com/',
    description: 'Open community breaking calendar aggregating verified dates, venues, and qualifier paths across Europe & worldwide.',
  },
  {
    name: 'WDSF Breaking World Ranking',
    type: 'World Rankings',
    url: 'https://www.worlddancesport.org/Ranking',
    instagram: '@_breakingforgold',
    description: 'Official global B-Boy & B-Girl ranking points across Breaking for Gold World Series and Continental Championships.',
  },
  {
    name: 'Red Bull TV — Breaking Hub',
    type: 'Livestream & Archive',
    url: 'https://www.redbull.com/int-en/event-series/bc-one',
    youtube: 'https://www.youtube.com/@RedBullBCOne',
    instagram: '@redbullbcone',
    description: 'Live streams, event pages, and documentary archives for Red Bull BC One World Finals and Camps.',
  },
  {
    name: 'Battle of the Year (BOTY) Official',
    type: 'Official Festival',
    url: 'https://battleoftheyear.net/en',
    instagram: '@battleoftheyearofficial',
    description: 'Official home of the world’s longest-running crew breaking championship (founded 1990), returning to Hannover Nov 6, 2027.',
  },
  {
    name: 'The Legits Blast / Outbreak Europe',
    type: 'Official Festival',
    url: 'https://www.thelegitsblast.com/outbreak-europe/qualifiers',
    instagram: '@outbreakeurope',
    description: 'Official international qualifier listings, workshops, and festival passes for Banská Bystrica (July 18–25, 2027).',
  },
  {
    name: 'The Notorious IBE Official',
    type: 'Official Festival',
    url: 'https://www.thenotoriousibe.com/',
    instagram: '@thenotoriousibe',
    description: 'International hip-hop dance festival news, lineups, and cypher schedules for Heerlen (Aug 6–8, 2027).',
  },
  {
    name: "Breakin' Convention (Sadler's Wells)",
    type: 'Official Festival',
    url: 'https://www.breakinconvention.com/',
    instagram: '@breakinconvention',
    description: 'Curated by Jonzi D — hip-hop dance theatre festival, cyphers, and workshops at Sadler’s Wells London (May 1–2, 2027).',
  },
];

/**
 * Verified multi-source December 2026 & 2027 breaking dispatches sourced across
 * and8.dance, Red Bull, WDSF, Undisputed Masters, Dance Mogul Magazine, and official festival portals.
 */
export const CURATED_LIVE_FEED: FeedArticle[] = [
  {
    id: 'wire-wdsf-paris-2026',
    title: 'Grand Finale in Paris: Shigekix Defends Breaking World Title at Adidas Arena',
    summary:
      'The 2026 WDSF World Championships Breaking & Hip-Hop Freestyle wrapped up at Paris’s Adidas Arena (Dec 4–6, 2026) with Shigekix defending gold alongside standout runs from B-Girl Royal and Rubix.',
    url: 'https://www.worlddancesport.org/News/wdsf-world-championships-paris-2026-finale-rubix-shigekix-recap-3982',
    source: 'WDSF Breaking Newsroom',
    sourceKey: 'wdsf',
    sourceType: 'Federation',
    category: 'Results',
    publishedAt: '2026-12-07T18:00:00Z',
    image: 'https://i.ytimg.com/vi/O--lb2uPMHc/hqdefault.jpg',
    website: 'https://www.worlddancesport.org/News?filter=breaking',
    instagram: '@_breakingforgold',
  },
  {
    id: 'wire-bcone-2027-capetown',
    title: 'Official: Red Bull BC One World Final 2027 Set for Cape Town’s Grand Parade (Oct 23, 2027)',
    summary:
      'Twenty years after Johannesburg 2007, Red Bull BC One returns to South Africa outdoors at the Grand Parade opposite Cape Town City Hall on October 23, 2027—following Jet Leg (Italy) and Syssy (France) winning their first world titles in Toronto.',
    url: 'https://www.redbull.com/int-en/events/red-bull-bc-one-world-final-cape-town-2027',
    source: 'Red Bull BC One Official',
    sourceKey: 'redbull',
    sourceType: 'Battle Series',
    category: 'Announcement',
    publishedAt: '2026-12-05T15:30:00Z',
    image: 'https://i.ytimg.com/vi/KfYkTusPn_I/hqdefault.jpg',
    website: 'https://www.redbull.com/int-en/events/red-bull-bc-one-world-final-cape-town-2027',
    youtube: 'https://www.youtube.com/@RedBullBCOne',
    instagram: '@redbullbcone',
  },
  {
    id: 'wire-and8-boty-2027-hannover',
    title: 'Battle of the Year World Final 2027 Returns Home to Hannover on November 6, 2027',
    summary:
      'Confirmed on and8.dance and battleoftheyear.net: the world’s most historic crew championship returns to its 1990 birthplace in Hannover, Germany on November 6, 2027.',
    url: 'https://and8.dance/en/events',
    source: 'and8.dance Event Portal',
    sourceKey: 'and8',
    sourceType: 'Event Portal',
    category: 'Calendar',
    publishedAt: '2026-12-04T11:00:00Z',
    image: 'https://i.ytimg.com/vi/jSZ9QB5Myw4/hqdefault.jpg',
    website: 'https://battleoftheyear.net/en',
    registrationUrl: 'https://and8.dance/en/events',
    instagram: '@battleoftheyearofficial',
  },
  {
    id: 'wire-and8-wbc-2027',
    title: 'World Breaking Classic World Final 2027 Locked for May 22–23 in Eindhoven',
    summary:
      'Two days of elite 2vs2 battles, Golden Rounds, live music, and global cyphers return to Eindhoven, Netherlands on May 22–23, 2027. Registration and updates hosted via and8.dance.',
    url: 'https://and8.dance/en/e/5640',
    source: 'and8.dance Event Portal',
    sourceKey: 'and8',
    sourceType: 'Event Portal',
    category: 'Calendar',
    publishedAt: '2026-12-03T14:00:00Z',
    image: 'https://i.ytimg.com/vi/x2Ee5Y46p58/hqdefault.jpg',
    website: 'https://and8.dance/en/e/5640',
    registrationUrl: 'https://and8.dance/en/e/5640',
    youtube: 'https://www.youtube.com/watch?v=x2Ee5Y46p58',
    instagram: '@worldbreakingclassic',
  },
  {
    id: 'wire-dmm-victor-toronto',
    title: 'Dance Mogul Magazine: B-Boy Victor’s 2026 Road Back & Jet Leg / Syssy Toronto Recap',
    summary:
      'Full breakdown of the November 29, 2026 Red Bull BC One World Final at Toronto’s Mattamy Athletic Centre: Italy’s Jet Leg defeats Hiro10 and France’s Syssy defeats two-time champion India.',
    url: 'https://www.dancemogul.com/b-boy-victor-red-bull-bc-one-2026/',
    source: 'Dance Mogul Magazine',
    sourceKey: 'dancemogul',
    sourceType: 'Journalism',
    category: 'Results',
    publishedAt: '2026-11-30T16:00:00Z',
    image: 'https://i.ytimg.com/vi/N_VER2t8K7c/hqdefault.jpg',
    website: 'https://www.dancemogul.com/b-boy-victor-red-bull-bc-one-2026/',
    youtube: 'https://www.youtube.com/watch?v=N_VER2t8K7c',
    instagram: '@dancemogulmagazine',
  },
  {
    id: 'wire-undisputed-saopaulo-2027',
    title: 'FUJIFILM instax™ Undisputed Masters 2026–2027 Qualifiers Lead to São Paulo World Final (Mar 2027)',
    summary:
      'Solo B-Boy, B-Girl, and 5vs5 Crew champions from Kyoto, The Notorious IBE, and Accra (Afrobreak Ghana) earn direct Top 8 invitations to the Undisputed World Final in São Paulo, Brazil in March 2027.',
    url: 'https://undisputedmasters.com/accra/',
    source: 'Undisputed Masters Series',
    sourceKey: 'undisputed',
    sourceType: 'Battle Series',
    category: 'Announcement',
    publishedAt: '2026-11-26T11:00:00Z',
    image: 'https://undisputedmasters.com/wp-content/uploads/2023/02/Hiro10.jpg',
    website: 'https://undisputedmasters.com/',
    registrationUrl: 'https://and8.dance/en/e/5709/register',
    instagram: '@undisputedmasters',
  },
  {
    id: 'wire-and8-unbreakable-2027',
    title: 'Unbreakable UB22 Edition Confirmed for September 3–5, 2027 on the Oostende Coast',
    summary:
      'Belgium’s 22nd edition of Unbreakable returns to Oostende on Sept 3–5, 2027 with the Welcome Jam, 1vs1 Pro Breaking Kids (U17), B-Boy/B-Girl solo brackets, and Crew vs Crew finals.',
    url: 'https://and8.dance/en/e/5746',
    source: 'and8.dance Event Portal',
    sourceKey: 'and8',
    sourceType: 'Event Portal',
    category: 'Calendar',
    publishedAt: '2026-11-24T10:00:00Z',
    image: 'https://i.ytimg.com/vi/WjkuyyZDSR4/hqdefault.jpg',
    website: 'https://unbreakable.be/',
    registrationUrl: 'https://and8.dance/en/e/5746',
    instagram: '@unbreakable_breaking_champs',
  },
  {
    id: 'wire-ibe-2027-dates',
    title: 'Save the Date: The Notorious IBE 2027 Confirmed for August 6–8 in Heerlen',
    summary:
      'The Notorious IBE locked in August 6–8, 2027 in Heerlen, Netherlands, featuring outdoor city-center cyphers, conceptual battles, and the Undisputed Masters qualifier.',
    url: 'https://www.thenotoriousibe.com/savethedate/',
    source: 'Break Atlas Wire',
    sourceKey: 'wire',
    sourceType: 'Battle Series',
    category: 'Announcement',
    publishedAt: '2026-11-22T09:00:00Z',
    image: 'https://www.thenotoriousibe.com/wp-content/uploads/2026/08/1-Remember-The-Time-VIBE-IBE-2026-Credits-@scottakoz-1000x667.jpg',
    website: 'https://www.thenotoriousibe.com/',
    registrationUrl: 'https://and8.dance/en/e/5620',
    instagram: '@thenotoriousibe',
  },
  {
    id: 'wire-outbreak-2027',
    title: 'Outbreak Europe 2027 (The Legits Blast) Confirmed July 18–25 at Europa SC, Banská Bystrica',
    summary:
      'International Outbreak Europe 2027 Qualifiers are underway across Europe, Asia, and the Americas leading into 8 days of 2v2, 1v1, Rep Your Country, and cyphers in Slovakia.',
    url: 'https://www.thelegitsblast.com/outbreak-europe/qualifiers',
    source: 'Break Atlas Wire',
    sourceKey: 'wire',
    sourceType: 'Battle Series',
    category: 'Calendar',
    publishedAt: '2026-11-18T14:00:00Z',
    image: 'https://www.thelegitsblast.com/media/outbreak/outbreak-2026-3.jpeg',
    website: 'https://www.thelegitsblast.com/',
    registrationUrl: 'https://breaking-calendar.com/en/events/cmvm91lit008dylw2l4mzknaq',
    instagram: '@outbreakeurope',
  },
];
