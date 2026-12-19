#!/usr/bin/env node
/**
 * Break Atlas Real Media Downloader (Zero AI Images)
 * Downloads verified real battle stills, venue/city photographs, official
 * event/venue/crew logos, and real municipal coats of arms / city seals into
 * public/media/ so every visual asset is served same-origin (/media/...) and
 * never blocked by preview CSP or cross-origin restrictions.
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const UA = 'BreakAtlasMediaBuilder/2.0 (https://github.com/HHDC-PARIS/break-atlas)';
const ROOT = path.resolve(process.cwd(), 'public', 'media');

// ---------------------------------------------------------------------------
// 1. REAL BATTLE, VENUE & CITY PHOTOGRAPHS (ZERO AI)
// ---------------------------------------------------------------------------
const PHOTOS = {
  // Real breaking battle stills & official event photographs
  'battle-bcone': 'https://i.ytimg.com/vi/KfYkTusPn_I/hqdefault.jpg',
  'battle-bcone-2': 'https://i.ytimg.com/vi/BP37MA4SIjU/hqdefault.jpg',
  'battle-boty': 'https://i.ytimg.com/vi/jSZ9QB5Myw4/hqdefault.jpg',
  'battle-btf': 'https://i.ytimg.com/vi/aWudCnn6VeY/hqdefault.jpg',
  'battle-taipei': 'https://i.ytimg.com/vi/3BHOC5IAhY4/hqdefault.jpg',
  'battle-wdsf': 'https://i.ytimg.com/vi/O--lb2uPMHc/hqdefault.jpg',
  'battle-undisputed': 'https://undisputedmasters.com/wp-content/uploads/2023/02/Hiro10.jpg',
  'battle-outbreak': 'https://i.ytimg.com/vi/x2Ee5Y46p58/hqdefault.jpg',
  'battle-legits': 'https://i.ytimg.com/vi/EBR6ZNvbxP0/hqdefault.jpg',
  'battle-ibe': 'https://www.thenotoriousibe.com/wp-content/uploads/2026/08/1-Remember-The-Time-VIBE-IBE-2026-Credits-@scottakoz-1000x667.jpg',
  'battle-ibe-2': 'https://i.ytimg.com/vi/PeCz_2koUOU/hqdefault.jpg',
  'battle-unbreakable': 'https://i.ytimg.com/vi/WjkuyyZDSR4/hqdefault.jpg',
  'battle-fss': 'https://i.ytimg.com/vi/Pa0SARJgYIk/hqdefault.jpg',
  'battle-silverback': 'https://i.ytimg.com/vi/GCdFtJprOmo/hqdefault.jpg',
  'battle-ruggeds': 'https://i.ytimg.com/vi/kdCrbnkRSJg/hqdefault.jpg',
  'battle-jinjo': 'https://i.ytimg.com/vi/5X2uzjYALpc/hqdefault.jpg',
  'battle-vagabonds': 'https://i.ytimg.com/vi/38PLexFgJF0/hqdefault.jpg',
  'battle-rocksteady': 'https://i.ytimg.com/vi/fbaRZgnDV1s/hqdefault.jpg',
  'battle-bodycarnival': 'https://i.ytimg.com/vi/1xJrNkIZ10c/hqdefault.jpg',
  'battle-monkees': 'https://i.ytimg.com/vi/7nX9cDBrjoA/hqdefault.jpg',
  'battle-stance': 'https://i.ytimg.com/vi/N_VER2t8K7c/hqdefault.jpg',

  // Real street, cultural center & city photographs (Unsplash verified)
  'spot-studio': 'https://images.unsplash.com/photo-1508700929628-666bc8bd84ea?auto=format&fit=crop&w=960&q=80',
  'spot-cypher': 'https://images.unsplash.com/photo-1547153760-18fc86324498?auto=format&fit=crop&w=960&q=80',
  'city-paris': 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=960&q=80',
  'city-paris-2': 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=960&q=80',
  'city-paris-3': 'https://images.unsplash.com/photo-1550950158-d0d960dff51b?auto=format&fit=crop&w=960&q=80',
  'city-london': 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=960&q=80',
  'city-berlin': 'https://images.unsplash.com/photo-1560969184-10fe8719e047?auto=format&fit=crop&w=960&q=80',
  'city-munich': 'https://images.unsplash.com/photo-1595867818082-083862f3d630?auto=format&fit=crop&w=960&q=80',
  'city-zurich': 'https://images.unsplash.com/photo-1515488764276-beab7607c1e6?auto=format&fit=crop&w=960&q=80',
  'city-amsterdam': 'https://images.unsplash.com/photo-1534351590666-13e3e96b5017?auto=format&fit=crop&w=960&q=80',
  'city-brussels': 'https://images.unsplash.com/photo-1519197924294-4ba991a11128?auto=format&fit=crop&w=960&q=80',
  'city-milan': 'https://images.unsplash.com/photo-1513581166391-887a96ddeafd?auto=format&fit=crop&w=960&q=80',
  'city-rome': 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=960&q=80',
  'city-barcelona': 'https://images.unsplash.com/photo-1583422409516-2895a77efded?auto=format&fit=crop&w=960&q=80',
  'city-madrid': 'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?auto=format&fit=crop&w=960&q=80',
  'city-lisbon': 'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&w=960&q=80',
  'city-vienna': 'https://images.unsplash.com/photo-1516550893923-42d28e5677af?auto=format&fit=crop&w=960&q=80',
  'city-prague': 'https://images.unsplash.com/photo-1519677100203-a0e668c92439?auto=format&fit=crop&w=960&q=80',
  'city-stockholm': 'https://images.unsplash.com/photo-1509356843151-3e7d96241e11?auto=format&fit=crop&w=960&q=80',
  'city-copenhagen': 'https://images.unsplash.com/photo-1513622470522-26c3c8a854bc?auto=format&fit=crop&w=960&q=80',
  'city-budapest': 'https://images.unsplash.com/photo-1551867633-194f125bddfa?auto=format&fit=crop&w=960&q=80',
  'city-hamburg': 'https://images.unsplash.com/photo-1473615695634-d284ec918736?auto=format&fit=crop&w=960&q=80',
  'city-tokyo': 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=960&q=80',
  'city-osaka': 'https://images.unsplash.com/photo-1590559899731-a382839e5549?auto=format&fit=crop&w=960&q=80',
  'city-seoul': 'https://images.unsplash.com/photo-1538485399081-7191377e8241?auto=format&fit=crop&w=960&q=80',
  'city-singapore': 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=960&q=80',
  'city-nyc': 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=960&q=80',
  'city-la': 'https://images.unsplash.com/photo-1534190760961-74e8c1c5c3da?auto=format&fit=crop&w=960&q=80',
  'city-chicago': 'https://images.unsplash.com/photo-1494522855154-9297ac14b55f?auto=format&fit=crop&w=960&q=80',
  'city-montreal': 'https://images.unsplash.com/photo-1519178614-68673b201f36?auto=format&fit=crop&w=960&q=80',
  'city-toronto': 'https://images.unsplash.com/photo-1517935706615-2717063c2225?auto=format&fit=crop&w=960&q=80',
  'city-vancouver': 'https://images.unsplash.com/photo-1559511260-66a654ae982a?auto=format&fit=crop&w=960&q=80',
  'city-saopaulo': 'https://images.unsplash.com/photo-1543059080-f9b1272213d5?auto=format&fit=crop&w=960&q=80',
  'city-buenosaires': 'https://images.unsplash.com/photo-1589909202802-8f4aadce1849?auto=format&fit=crop&w=960&q=80',
  'city-mexicocity': 'https://images.unsplash.com/photo-1518659526054-190340b32735?auto=format&fit=crop&w=960&q=80',
  'city-capetown': 'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=960&q=80',
  'city-melbourne': 'https://images.unsplash.com/photo-1514395462725-fb4566210144?auto=format&fit=crop&w=960&q=80',
  'city-sydney': 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=960&q=80',
  'city-athens': 'https://images.unsplash.com/photo-1555993539-1732b0258235?auto=format&fit=crop&w=960&q=80',
  'city-med': 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=960&q=80',
};

// ---------------------------------------------------------------------------
// 2. REAL OFFICIAL LOGOS & BRAND EMBLEMS (Events, Venues, Crews, Portals)
// ---------------------------------------------------------------------------
const LOGO_DOMAINS = {
  'and8': 'and8.dance',
  'redbull': 'redbull.com',
  'wdsf': 'worlddancesport.org',
  'undisputed': 'undisputedmasters.com',
  'breakthefloor': 'breakthefloor.fr',
  'breaking-calendar': 'breaking-calendar.com',
  'breakinconvention': 'breakinconvention.com',
  'boty': 'battleoftheyear.net',
  'checkthestyle': 'checkthestyle.it',
  'legitsblast': 'thelegitsblast.com',
  'ibe': 'thenotoriousibe.com',
  'unbreakable': 'unbreakable.be',
  'freestylesession': 'freestylesession.com',
  'justedebout': 'juste-debout.com',
  '104': '104.fr',
  'laplace': 'laplace-paris.com',
  'lavillette': 'lavillette.com',
  'southbank': 'southbankcentre.co.uk',
  'soulmavericks': 'soulmavericks.com',
  'flyingsteps': 'flying-steps.academy',
  'ndsm': 'ndsm.nl',
  'recyclart': 'recyclart.be',
  'pmthouseofdance': 'pmthouseofdance.com',
  'placedesarts': 'placedesarts.com',
  'ccsp': 'centrocultural.sp.gov.br',
  'fedsquare': 'fedsquare.com',
  'theruggeds': 'theruggeds.com',
  'pineapple': 'pineapple.uk.com',
  'fryshuset': 'fryshuset.se',
  'mqw': 'mqw.at',
  'matadero': 'mataderomadrid.org',
  'hipopsession': 'hipopsession.com',
  'dancemogul': 'dancemogul.com',
  'scape': 'scape.sg',
  'ruhrgames': 'ruhrgames.de',
  'bboyfactory': 'bboyfactory.com',
  'cultureshock': 'cultureshockdance.org',
  'breakfree': 'breakfreeworldwide.com',
  'robsonsquare': 'robsonsquare.com',
  'massivemonkees': 'massivemonkees.com',
  'jabbawockeez': 'jbwkz.com',
  'undergrounddance': 'theundergrounddance.com',
};

// ---------------------------------------------------------------------------
// 3. REAL OFFICIAL MUNICIPAL COATS OF ARMS / CITY CRESTS (Wikimedia Commons)
// ---------------------------------------------------------------------------
const CITY_ARMS_PAGES = {
  'paris': 'Coat of arms of Paris',
  'lyon': 'Coat of arms of Lyon',
  'marseille': 'Coat of arms of Marseille',
  'nantes': 'Coat of arms of Nantes',
  'montpellier': 'Coat of arms of Montpellier',
  'lille': 'Coat of arms of Lille',
  'london': 'Coat of arms of the City of London',
  'liverpool': 'Coat of arms of Liverpool',
  'berlin': 'Coat of arms of Berlin',
  'munich': 'Coat of arms of Munich',
  'hamburg': 'Coat of arms of Hamburg',
  'stuttgart': 'Coat of arms of Stuttgart',
  'hannover': 'Coat of arms of Hanover',
  'duisburg': 'Coat of arms of Duisburg',
  'amsterdam': 'Coat of arms of Amsterdam',
  'eindhoven': 'Coat of arms of Eindhoven',
  'rotterdam': 'Coat of arms of Rotterdam',
  'brussels': 'Coat of arms of Brussels',
  'antwerp': 'Coat of arms of Antwerp',
  'zurich': 'Coat of arms of Zurich',
  'geneva': 'Coat of arms of Geneva',
  'basel': 'Coat of arms of Basel',
  'bern': 'Coat of arms of Bern',
  'zug': 'Coat of arms of Zug',
  'vienna': 'Coat of arms of Vienna',
  'milan': 'Coat of arms of Milan',
  'rome': 'Coat of arms of Rome',
  'naples': 'Coat of arms of Naples',
  'trieste': 'Coat of arms of Trieste',
  'barcelona': 'Coat of arms of Barcelona',
  'madrid': 'Coat of arms of Madrid',
  'lisbon': 'Coat of arms of Lisbon',
  'porto': 'Coat of arms of Porto',
  'prague': 'Coat of arms of Prague',
  'warsaw': 'Coat of arms of Warsaw',
  'krakow': 'Coat of arms of Kraków',
  'lodz': 'Coat of arms of Łódź',
  'stockholm': 'Coat of arms of Stockholm',
  'copenhagen': 'Coat of arms of Copenhagen',
  'oslo': 'Coat of arms of Oslo',
  'helsinki': 'Coat of arms of Helsinki',
  'budapest': 'Coat of arms of Budapest',
  'bucharest': 'Coat of arms of Bucharest',
  'zagreb': 'Coat of arms of Zagreb',
  'ljubljana': 'Coat of arms of Ljubljana',
  'bratislava': 'Coat of arms of Bratislava',
  'athens': 'Coat of arms of Athens',
  'kyiv': 'Coat of arms of Kyiv',
  'moscow': 'Coat of arms of Moscow',
  'stpetersburg': 'Coat of arms of Saint Petersburg',
  'minsk': 'Coat of arms of Minsk',
  'tokyo': 'Symbols of Tokyo',
  'osaka': 'Osaka',
  'kyoto': 'Kyoto',
  'fukuoka': 'Fukuoka',
  'nagoya': 'Nagoya',
  'seoul': 'Seoul',
  'taipei': 'Taipei',
  'singapore': 'Coat of arms of Singapore',
  'bangkok': 'Seal of Bangkok',
  'manila': 'Seal of Manila',
  'kualalumpur': 'Coat of arms of Kuala Lumpur',
  'mumbai': 'Coat of arms of India',
  'astana': 'Coat of arms of Astana',
  'newyork': 'Seal of New York City',
  'losangeles': 'Seal of Los Angeles',
  'chicago': 'Seal of Chicago',
  'seattle': 'Seal of Seattle',
  'houston': 'Seal of Houston',
  'philadelphia': 'Seal of Philadelphia',
  'boston': 'Seal of Boston',
  'sanfrancisco': 'Seal of San Francisco',
  'sandiego': 'Seal of San Diego',
  'miami': 'Seal of Miami',
  'denver': 'Seal of Denver',
  'lasvegas': 'Seal of Las Vegas',
  'montreal': 'Coat of arms of Montreal',
  'toronto': 'Coat of arms of Toronto',
  'vancouver': 'Coat of arms of Vancouver',
  'mexicocity': 'Coat of arms of Mexico City',
  'saopaulo': 'Coat of arms of São Paulo (city)',
  'brasilia': 'Coat of arms of the Federal District (Brazil)',
  'buenosaires': 'Coat of arms of Buenos Aires',
  'santiago': 'Coat of arms of Santiago, Chile',
  'bogota': 'Coat of arms of Bogotá',
  'lima': 'Coat of arms of Lima',
  'caracas': 'Coat of arms of Caracas',
  'capetown': 'Coat of arms of Cape Town',
  'johannesburg': 'Coat of arms of Johannesburg',
  'casablanca': 'Coat of arms of Morocco',
  'dakar': 'Coat of arms of Senegal',
  'accra': 'Coat of arms of Ghana',
  'kampala': 'Coat of arms of Uganda',
  'melbourne': 'Coat of arms of Melbourne',
  'sydney': 'Coat of arms of Sydney',
  'brisbane': 'Coat of arms of Brisbane',
  'auckland': 'Coat of arms of Auckland',
  // Country emblems fallback
  'france': 'National emblem of France',
  'uk': 'Royal coat of arms of the United Kingdom',
  'germany': 'Coat of arms of Germany',
  'netherlands': 'Coat of arms of the Netherlands',
  'belgium': 'Coat of arms of Belgium',
  'switzerland': 'Coat of arms of Switzerland',
  'italy': 'Emblem of Italy',
  'spain': 'Coat of arms of Spain',
  'portugal': 'Coat of arms of Portugal',
  'poland': 'Coat of arms of Poland',
  'ukraine': 'Coat of arms of Ukraine',
  'slovakia': 'Coat of arms of Slovakia',
  'greece': 'Coat of arms of Greece',
  'cyprus': 'Coat of arms of Cyprus',
  'japan': 'Imperial Seal of Japan',
  'southkorea': 'Emblem of South Korea',
  'taiwan': 'National Emblem of the Republic of China',
  'china': 'National Emblem of the People\'s Republic of China',
  'usa': 'Great Seal of the United States',
  'canada': 'Coat of arms of Canada',
  'brazil': 'Coat of arms of Brazil',
  'southafrica': 'Coat of arms of South Africa',
  'australia': 'Coat of arms of Australia',
};

async function fetchBinary(url, timeoutMs = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': UA, Accept: 'image/*,*/*;q=0.8' },
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 300) return null;
    if (!ct.includes('image') && !ct.includes('octet-stream')) return null;
    return { buf, ct };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fileExistsValid(filePath) {
  try {
    const st = await fs.stat(filePath);
    return st.size > 300;
  } catch {
    return false;
  }
}

async function downloadPhotos() {
  const dir = path.join(ROOT, 'photos');
  await fs.mkdir(dir, { recursive: true });
  let ok = 0;
  let failed = [];

  for (const [slug, url] of Object.entries(PHOTOS)) {
    const target = path.join(dir, `${slug}.jpg`);
    if (await fileExistsValid(target)) {
      ok++;
      continue;
    }
    const result = await fetchBinary(url);
    if (result) {
      await fs.writeFile(target, result.buf);
      ok++;
    } else {
      failed.push(slug);
    }
  }
  console.log(`Photos: ${ok}/${Object.keys(PHOTOS).length} ready` + (failed.length ? ` (failed: ${failed.join(', ')})` : ''));
}

async function downloadLogos() {
  const dir = path.join(ROOT, 'logos');
  await fs.mkdir(dir, { recursive: true });
  let ok = 0;
  let failed = [];

  for (const [slug, domain] of Object.entries(LOGO_DOMAINS)) {
    const target = path.join(dir, `${slug}.png`);
    if (await fileExistsValid(target)) {
      ok++;
      continue;
    }
    const url = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`;
    const result = await fetchBinary(url);
    if (result) {
      await fs.writeFile(target, result.buf);
      ok++;
    } else {
      failed.push(slug);
    }
  }
  console.log(`Logos: ${ok}/${Object.keys(LOGO_DOMAINS).length} ready` + (failed.length ? ` (failed: ${failed.join(', ')})` : ''));
}

async function resolveWikiThumbnails(pageTitles) {
  const map = new Map();
  // Batch 20 titles per MediaWiki API call
  for (let i = 0; i < pageTitles.length; i += 20) {
    const chunk = pageTitles.slice(i, i + 20);
    const url =
      'https://en.wikipedia.org/w/api.php?action=query&redirects=1&prop=pageimages&pithumbsize=180&format=json&titles=' +
      encodeURIComponent(chunk.join('|'));
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA } });
      if (!res.ok) continue;
      const data = await res.json();
      const redirects = new Map();
      for (const r of data.query?.redirects || []) {
        redirects.set(r.to, r.from);
      }
      const normalized = new Map();
      for (const n of data.query?.normalized || []) {
        normalized.set(n.to, n.from);
      }
      for (const page of Object.values(data.query?.pages || {})) {
        const src = page.thumbnail?.source;
        if (!src) continue;
        map.set(page.title, src);
        const origFromRedir = redirects.get(page.title);
        if (origFromRedir) map.set(origFromRedir, src);
        const origFromNorm = normalized.get(origFromRedir || page.title);
        if (origFromNorm) map.set(origFromNorm, src);
      }
    } catch {
      // ignore batch error
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  return map;
}

async function downloadCityArms() {
  const dir = path.join(ROOT, 'arms');
  await fs.mkdir(dir, { recursive: true });

  const entries = Object.entries(CITY_ARMS_PAGES);
  const missingEntries = [];
  let alreadyOk = 0;

  for (const [slug, title] of entries) {
    const target = path.join(dir, `${slug}.png`);
    if (await fileExistsValid(target)) {
      alreadyOk++;
    } else {
      missingEntries.push([slug, title]);
    }
  }

  if (missingEntries.length === 0) {
    console.log(`City Arms: ${alreadyOk}/${entries.length} ready`);
    return;
  }

  const thumbMap = await resolveWikiThumbnails(missingEntries.map(([, t]) => t));
  let ok = alreadyOk;
  const failed = [];

  for (const [slug, title] of missingEntries) {
    const thumbUrl = thumbMap.get(title);
    if (!thumbUrl) {
      failed.push(slug);
      continue;
    }
    const result = await fetchBinary(thumbUrl, 15000);
    if (result) {
      await fs.writeFile(path.join(dir, `${slug}.png`), result.buf);
      ok++;
    } else {
      failed.push(slug);
    }
    // Gentle 80ms pacing for Wikimedia thumbnail servers
    await new Promise((r) => setTimeout(r, 80));
  }

  console.log(`City Arms: ${ok}/${entries.length} ready` + (failed.length ? ` (no wiki thumb: ${failed.join(', ')})` : ''));
}

async function main() {
  await fs.mkdir(ROOT, { recursive: true });
  await downloadPhotos();
  await downloadLogos();
  await downloadCityArms();

  // Write a manifest JSON so build/data scripts know every verified local file
  const [photos, logos, arms] = await Promise.all([
    fs.readdir(path.join(ROOT, 'photos')),
    fs.readdir(path.join(ROOT, 'logos')),
    fs.readdir(path.join(ROOT, 'arms')),
  ]);
  const manifest = {
    generatedAt: new Date().toISOString(),
    photos: photos.sort(),
    logos: logos.sort(),
    arms: arms.sort(),
  };
  await fs.writeFile(
    path.join(ROOT, 'manifest.json'),
    JSON.stringify(manifest, null, 2),
    'utf8'
  );
  console.log(
    `Manifest saved: ${photos.length} photos, ${logos.length} logos, ${arms.length} coats of arms.`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
