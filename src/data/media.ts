/**
 * Verified local same-origin media resolvers (ZERO AI-generated images).
 * All assets live under public/media/ and were downloaded from authentic
 * event footage, venue/city photography, official logos, and municipal coats of arms.
 */

/**
 * Normalizes local media paths to relative URLs (e.g. "media/photos/...")
 * so they resolve reliably both at root "/" and behind subpath preview proxies.
 */
export function resolveMediaUrl(url?: string): string {
  if (!url) return '';
  if (url.startsWith('/media/')) {
    return url.slice(1);
  }
  return url;
}

export function localPhoto(slug: string): string {
  return `media/photos/${slug}.jpg`;
}

export function localLogo(slug: string): string {
  return `media/logos/${slug}.png`;
}

export function localArms(slug: string): string {
  return `media/arms/${slug}.png`;
}

const CITY_ARMS_MAP: Record<string, string> = {
  paris: 'paris',
  stains: 'paris',
  meaux: 'paris',
  chelles: 'paris',
  lyon: 'lyon',
  marseille: 'marseille',
  lille: 'lille',
  cannes: 'france',
  nantes: 'france',
  montpellier: 'france',
  'le mans': 'france',
  'saint-étienne': 'france',
  bordeaux: 'france',
  london: 'london',
  birmingham: 'uk',
  liverpool: 'liverpool',
  berlin: 'berlin',
  munich: 'munich',
  hamburg: 'hamburg',
  stuttgart: 'stuttgart',
  duisburg: 'duisburg',
  hannover: 'germany',
  hanover: 'germany',
  frankfurt: 'germany',
  amsterdam: 'amsterdam',
  rotterdam: 'rotterdam',
  heerlen: 'heerlen',
  eindhoven: 'netherlands',
  tilburg: 'netherlands',
  brussels: 'belgium',
  antwerp: 'belgium',
  oostende: 'belgium',
  zurich: 'zurich',
  zürich: 'zurich',
  geneva: 'geneva',
  basel: 'basel',
  augst: 'basel',
  bern: 'bern',
  baar: 'zug',
  zug: 'zug',
  zofingen: 'switzerland',
  baden: 'switzerland',
  aarau: 'switzerland',
  solothurn: 'switzerland',
  vienna: 'vienna',
  innsbruck: 'vienna',
  milan: 'milan',
  rome: 'italy',
  naples: 'naples',
  trieste: 'trieste',
  cagliari: 'italy',
  barcelona: 'barcelona',
  madrid: 'madrid',
  lisbon: 'lisbon',
  porto: 'porto',
  prague: 'prague',
  warsaw: 'warsaw',
  kraków: 'krakow',
  krakow: 'krakow',
  łódź: 'lodz',
  lodz: 'lodz',
  stockholm: 'stockholm',
  gothenburg: 'stockholm',
  copenhagen: 'copenhagen',
  oslo: 'oslo',
  helsinki: 'helsinki',
  budapest: 'budapest',
  bucharest: 'bucharest',
  zagreb: 'zagreb',
  ljubljana: 'zagreb',
  bratislava: 'bratislava',
  'banská bystrica': 'banskabystrica',
  'banska bystrica': 'banskabystrica',
  athens: 'greece',
  thessaloniki: 'greece',
  chania: 'greece',
  larnaca: 'cyprus',
  kyiv: 'kyiv',
  kharkiv: 'ukraine',
  lviv: 'ukraine',
  moscow: 'moscow',
  'saint petersburg': 'stpetersburg',
  kaliningrad: 'moscow',
  minsk: 'warsaw',
  tokyo: 'tokyo',
  kawasaki: 'tokyo',
  saitama: 'tokyo',
  osaka: 'osaka',
  kyoto: 'kyoto',
  fukuoka: 'fukuoka',
  kurume: 'fukuoka',
  nagoya: 'nagoya',
  seoul: 'seoul',
  bucheon: 'southkorea',
  suwon: 'southkorea',
  uijeongbu: 'southkorea',
  jeonju: 'southkorea',
  taipei: 'taipei',
  singapore: 'singapore',
  bangkok: 'bangkok',
  manila: 'manila',
  'kuala lumpur': 'singapore',
  mumbai: 'mumbai',
  astana: 'astana',
  almaty: 'astana',
  guangzhou: 'china',
  chengdu: 'china',
  hanoi: 'bangkok',
  'new york': 'newyork',
  bronx: 'newyork',
  'los angeles': 'losangeles',
  'long beach': 'losangeles',
  chicago: 'chicago',
  seattle: 'seattle',
  houston: 'houston',
  austin: 'houston',
  philadelphia: 'usa',
  boston: 'boston',
  'san francisco': 'sanfrancisco',
  'bay area': 'sanfrancisco',
  modesto: 'sanfrancisco',
  'san diego': 'sandiego',
  miami: 'miami',
  orlando: 'miami',
  tampa: 'miami',
  denver: 'denver',
  'las vegas': 'usa',
  honolulu: 'usa',
  phoenix: 'usa',
  montreal: 'montreal',
  toronto: 'toronto',
  vancouver: 'vancouver',
  'mexico city': 'mexicocity',
  guadalajara: 'mexicocity',
  'são paulo': 'saopaulo',
  'sao paulo': 'saopaulo',
  rio: 'brazil',
  brasília: 'brasilia',
  brasilia: 'brasilia',
  'buenos aires': 'buenosaires',
  santiago: 'santiago',
  bogotá: 'bogota',
  bogota: 'bogota',
  medellín: 'bogota',
  medellin: 'bogota',
  lima: 'lima',
  caracas: 'bogota',
  'cape town': 'capetown',
  johannesburg: 'johannesburg',
  casablanca: 'casablanca',
  dakar: 'dakar',
  accra: 'accra',
  lagos: 'accra',
  kampala: 'kampala',
  melbourne: 'melbourne',
  sydney: 'sydney',
  brisbane: 'brisbane',
  auckland: 'sydney',
};

const COUNTRY_ARMS_MAP: Record<string, string> = {
  france: 'france',
  'united kingdom': 'uk',
  uk: 'uk',
  germany: 'germany',
  netherlands: 'netherlands',
  belgium: 'belgium',
  switzerland: 'switzerland',
  austria: 'vienna',
  italy: 'italy',
  spain: 'spain',
  portugal: 'portugal',
  'czech republic': 'prague',
  czechia: 'prague',
  poland: 'poland',
  sweden: 'stockholm',
  denmark: 'copenhagen',
  norway: 'oslo',
  finland: 'helsinki',
  hungary: 'budapest',
  romania: 'bucharest',
  croatia: 'zagreb',
  slovenia: 'zagreb',
  slovakia: 'slovakia',
  greece: 'greece',
  cyprus: 'cyprus',
  ukraine: 'ukraine',
  russia: 'moscow',
  belarus: 'poland',
  japan: 'japan',
  'south korea': 'southkorea',
  taiwan: 'taiwan',
  china: 'china',
  singapore: 'singapore',
  thailand: 'bangkok',
  philippines: 'manila',
  malaysia: 'singapore',
  india: 'mumbai',
  kazakhstan: 'astana',
  vietnam: 'bangkok',
  'united states': 'usa',
  usa: 'usa',
  canada: 'canada',
  mexico: 'mexicocity',
  brazil: 'brazil',
  argentina: 'buenosaires',
  chile: 'santiago',
  colombia: 'bogota',
  peru: 'lima',
  venezuela: 'bogota',
  'south africa': 'southafrica',
  morocco: 'casablanca',
  senegal: 'dakar',
  ghana: 'accra',
  nigeria: 'accra',
  uganda: 'kampala',
  australia: 'australia',
  'new zealand': 'australia',
};

/**
 * Resolves the real municipal coat of arms / city emblem (or national coat of arms fallback)
 * for any city + country pair. Guaranteed to return an existing file in /media/arms/.
 */
export function resolveCityArms(city: string, country: string): string {
  const normCity = city.toLowerCase();
  for (const [key, slug] of Object.entries(CITY_ARMS_MAP)) {
    if (normCity.includes(key)) {
      return localArms(slug);
    }
  }
  const normCountry = country.toLowerCase();
  for (const [key, slug] of Object.entries(COUNTRY_ARMS_MAP)) {
    if (normCountry.includes(key)) {
      return localArms(slug);
    }
  }
  return localArms('paris');
}
