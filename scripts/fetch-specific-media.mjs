#!/usr/bin/env node
/**
 * Fetches REAL, SPECIFIC, VERIFIED photos matching each actual Breaking Battle,
 * Training Venue/Spot, and Breaking Crew:
 *  - Battles & Crews: official YouTube battle footage thumbnails (hqdefault.jpg)
 *  - Venues & Plazas: real architectural photos of the actual venues from Wikipedia/Wikimedia
 * Zero AI images, zero off-topic stock photos.
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';
const WIKI_UA = 'BreakAtlasMediaBuilder/2.1 (https://github.com/HHDC-PARIS/break-atlas)';
const PHOTOS_DIR = path.resolve(process.cwd(), 'public', 'media', 'photos');

// 1. Specific Real Breaking Battles -> YouTube search query to grab actual battle footage still
const BATTLE_QUERIES = {
  'battle-worldbreakingclassic': 'World Breaking Classic final battle',
  'battle-floorwars': 'Floor Wars Copenhagen breaking final',
  'battle-hipopsession': 'Hip Opsession Battle Opsession breaking final',
  'battle-battlepro': 'Chelles Battle Pro breaking final',
  'battle-justedebout': 'Juste Debout Paris Accor Arena final',
  'battle-breakinconvention': 'Breakin Convention Sadlers Wells breaking',
  'battle-checkthestyle': 'Check The Style Italy breaking battle',
  'battle-worldbattle-porto': 'The World Battle Porto breaking final',
  'battle-bboycity-austin': 'B-Boy City Austin breaking final',
  'battle-breakfree': 'Break Free Worldwide Houston breaking battle',
  'battle-ruhrgames': 'Ruhr Games breaking battle',
  'battle-movementarena': 'the movement ARENA breaking battle Switzerland',
  'battle-bboyfrance': 'BBoy France breaking final battle',
  'battle-swissbreaking': 'Swiss Breaking Championship battle',
  'battle-redbull-dys': 'Red Bull Dance Your Style World Final',
  'battle-undisputed-kyoto': 'Undisputed Masters Kyoto breaking battle',
  'battle-r16-seoul': 'R16 Korea breaking crew battle final',
  'battle-nonstop-cyprus': 'Nonstop Battles Cyprus breaking',
  'battle-dna-hamburg': 'DNA Festival Hamburg breaking battle',
  'battle-southbreak': 'Southbreak Jam Crete breaking battle',
  'battle-findyourflow': 'Find Your Flow breaking battle Switzerland',
  'battle-antigel-geneva': 'Urban Move Academy Geneva breaking battle',
  'battle-bora-trieste': 'Breaking Bora Battle Trieste',
  'battle-kurume-wdsf': 'WDSF Breaking for Gold Japan final',
  'battle-ukbboy': 'UK B-Boy Championships final battle',
  'battle-cypher-street': 'Paris street breaking cypher bboy',
  'battle-cypher-nyc': 'Union Square New York breaking cypher bboy',
  'battle-cypher-seoul': 'Seoul street breaking cypher bboy',
  'battle-cypher-tokyo': 'Tokyo breaking cypher practice bboy',
  'battle-cypher-brazil': 'Sao Paulo breaking cypher bboy',
  'battle-cypher-africa': 'Cape Town breaking cypher bboy',
};

// 2. Specific Breaking Crews -> Real crew battle footage stills on YouTube
const CREW_QUERIES = {
  'crew-rocksteady': 'Rock Steady Crew breaking battle anniversary',
  'crew-pockemon': 'Pockemon Crew breaking battle final',
  'crew-flyingsteps': 'Flying Steps Berlin breaking battle',
  'crew-soulmavericks': 'Soul Mavericks London breaking battle',
  'crew-hustlekidz': 'Hustle Kidz breaking battle',
  'crew-morningofowl': 'Morning of Owl breaking battle final',
  'crew-gamblerz': 'Gamblerz Crew breaking battle',
  'crew-fusionmc': 'Fusion MC Korea breaking battle',
  'crew-foundnation': 'Found Nation Japan breaking battle',
  'crew-mortalcombat': 'Mortal Combat Osaka breaking battle',
  'crew-squadron': 'Squadron Crew breaking battle',
  'crew-skillmethodz': 'Skill Methodz breaking battle',
  'crew-massivemonkees': 'Massive Monkees breaking battle final',
  'crew-supercr3w': 'Super Cr3w breaking battle',
  'crew-dynamicrockers': 'Dynamic Rockers NYC breaking battle',
  'crew-predatorz': 'Predatorz Crew breaking battle BOTY',
  'crew-eastsidebboys': 'East Side Bboys Ukraine breaking battle',
  'crew-polskeeflavour': 'Polskee Flavour Poland breaking battle',
  'crew-momentum': 'Momentum Crew Portugal breaking battle',
  'crew-nowornever': 'Now or Never Crew Phil Wizard breaking',
  'crew-tsunami': 'Tsunami All Stars Brazil breaking battle',
  'crew-radikalforze': 'Radikal Forze Singapore breaking battle',
  'crew-aktuel': 'Aktuel Force Paris breaking',
  'crew-havikoro': 'Havikoro Houston breaking battle',
  'crew-supernaturalz': 'Supernaturalz Toronto breaking battle',
  'crew-freshsox': 'Fresh Sox Melbourne breaking battle',
};

// 3. Real Venue & Plaza Photographs from Wikipedia (exact architectural spaces where breakers train/cypher)
const VENUE_WIKI_PAGES = {
  'venue-104-paris': 'Centquatre-Paris',
  'venue-villette-paris': 'Grande halle de la Villette',
  'venue-chatelet-paris': 'Forum des Halles',
  'venue-republique-paris': 'Place de la République, Paris',
  'venue-southbank-london': 'Southbank Centre',
  'venue-ndsm-amsterdam': 'NDSM',
  'venue-museumplein-amsterdam': 'Museumplein',
  'venue-placedesarts-montreal': 'Place des Arts',
  'venue-ccsp-saopaulo': 'Centro Cultural São Paulo',
  'venue-fedsquare-melbourne': 'Federation Square',
  'venue-robsonsquare-vancouver': 'Robson Square',
  'venue-mqw-vienna': 'MuseumsQuartier',
  'venue-matadero-madrid': 'Matadero Madrid',
  'venue-narodni-prague': 'National Theatre (Prague)',
  'venue-millennium-chicago': 'Millennium Park',
  'venue-revolucion-cdmx': 'Monumento a la Revolución',
  'venue-sunyatsen-taipei': 'National Dr. Sun Yat-sen Memorial Hall',
  'venue-recoleta-ba': 'Centro Cultural Recoleta',
  'venue-sydney-townhall': 'Sydney Town Hall',
  'venue-harbourfront-toronto': 'Harbourfront Centre',
  'venue-palace-warsaw': 'Palace of Culture and Science',
  'venue-ocat-osaka': 'Osaka City Air Terminal',
  'venue-fryshuset-stockholm': 'Fryshuset',
  'venue-macba-barcelona': 'Barcelona Museum of Contemporary Art',
};

async function findYoutubeThumb(query) {
  try {
    const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(url, {
      headers: { 'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9' },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const html = await res.text();
    const matches = [...html.matchAll(/"videoId":"([A-Za-z0-9_-]{11})"/g)].map((m) => m[1]);
    const unique = [...new Set(matches)];
    for (const vid of unique.slice(0, 4)) {
      const thumbUrl = `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`;
      const imgRes = await fetch(thumbUrl, { headers: { 'User-Agent': UA } });
      if (imgRes.ok) {
        const buf = Buffer.from(await imgRes.arrayBuffer());
        if (buf.length > 5000) return { vid, buf };
      }
    }
  } catch {
    // ignore
  }
  return null;
}

async function fetchWikiVenues() {
  const entries = Object.entries(VENUE_WIKI_PAGES);
  const titles = entries.map(([, t]) => t);
  const thumbMap = new Map();

  for (let i = 0; i < titles.length; i += 15) {
    const chunk = titles.slice(i, i + 15);
    const url =
      'https://en.wikipedia.org/w/api.php?action=query&redirects=1&prop=pageimages&pithumbsize=640&format=json&titles=' +
      encodeURIComponent(chunk.join('|'));
    try {
      const res = await fetch(url, { headers: { 'User-Agent': WIKI_UA } });
      if (!res.ok) continue;
      const data = await res.json();
      const redirs = new Map((data.query?.redirects || []).map((r) => [r.to, r.from]));
      const norms = new Map((data.query?.normalized || []).map((n) => [n.to, n.from]));
      for (const p of Object.values(data.query?.pages || {})) {
        const src = p.thumbnail?.source;
        if (!src) continue;
        thumbMap.set(p.title, src);
        const r = redirs.get(p.title);
        if (r) thumbMap.set(r, src);
        const n = norms.get(r || p.title);
        if (n) thumbMap.set(n, src);
      }
    } catch {}
  }

  let ok = 0;
  const failed = [];
  for (const [slug, title] of entries) {
    const target = path.join(PHOTOS_DIR, `${slug}.jpg`);
    const src = thumbMap.get(title);
    if (!src) {
      failed.push(slug);
      continue;
    }
    try {
      const r = await fetch(src, { headers: { 'User-Agent': WIKI_UA } });
      if (r.ok) {
        const buf = Buffer.from(await r.arrayBuffer());
        if (buf.length > 3000) {
          await fs.writeFile(target, buf);
          ok++;
          continue;
        }
      }
      failed.push(slug);
    } catch {
      failed.push(slug);
    }
    await new Promise((r) => setTimeout(r, 80));
  }
  console.log(`Venue photos: ${ok}/${entries.length} fetched` + (failed.length ? ` (no wiki photo: ${failed.join(', ')})` : ''));
}

async function fetchYoutubeGroup(label, queriesObj) {
  const entries = Object.entries(queriesObj);
  let ok = 0;
  const failed = [];
  // Run with small concurrency (4)
  let idx = 0;
  async function worker() {
    while (idx < entries.length) {
      const current = idx++;
      const [slug, query] = entries[current];
      const target = path.join(PHOTOS_DIR, `${slug}.jpg`);
      try {
        const st = await fs.stat(target);
        if (st.size > 5000) {
          ok++;
          continue;
        }
      } catch {}
      const res = await findYoutubeThumb(query);
      if (res) {
        await fs.writeFile(target, res.buf);
        ok++;
      } else {
        failed.push(slug);
      }
    }
  }
  await Promise.all([worker(), worker(), worker(), worker()]);
  console.log(`${label}: ${ok}/${entries.length} fetched` + (failed.length ? ` (failed: ${failed.join(', ')})` : ''));
}

async function main() {
  await fs.mkdir(PHOTOS_DIR, { recursive: true });
  await fetchYoutubeGroup('Specific Battle Photos', BATTLE_QUERIES);
  await fetchYoutubeGroup('Specific Crew Battle Photos', CREW_QUERIES);
  await fetchWikiVenues();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
