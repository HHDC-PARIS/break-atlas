# Break Atlas

**Worldwide Breaking (Breakdance) Training Spots, Jams, Open Cyphers & Crews Locator.**

Break Atlas consolidates, updates, and upgrades the three original repositories (`BreakAtlas`, `BreakAtlas_Scaffold`, and `Break-Atlas-Web`) into one unified, type-safe Vite + React + TypeScript + Leaflet + Firebase web application with seamless offline/local fallback.

---

## What Was Consolidated & Upgraded

| Previous Repo | Carried Forward & Upgraded Here |
| :--- | :--- |
| **`BreakAtlas`** | Deduplicated European training spots & jams (`Centquatre`, `La Place`, `Parc de la Villette`, `BOTY France`, `DPC Jam`, `Rösti Summit`, `Breaking GB`, `Tempelhofer Feld`, `Munich Urban Factory`, `Rome Street Cyphers`, `Milan Breaking Hub`, `Barcelona Cyphers`), community star ratings & reviews, and portable JSON backup export/import. Removed conflicting surf-break placeholder data and truncated JS. |
| **`BreakAtlas_Scaffold`** | Upcoming **Events Calendar** view (grouped chronologically with `.ics` calendar downloads), **RSVP** attendance tracking, structured venue/floor/tag/contact metadata, cover image upload, and `Berlin Monthly Jam` + `Łódź Open Session` dataset entries. |
| **`Break-Atlas-Web`** | Global multi-continent dataset (Europe, Asia, North America, South America), split-screen **Leaflet + CARTO** Dark/Light map & theme toggle, customizable accent palette, **Crews Directory** (with working Join/Leave and **Create Crew** modal), **Favorites** with live category chips, **Breaker Profile** (bio, style, experience, social links, stats), click-on-map location picker, working **Get Directions**, and **Firebase Auth + Firestore + Hosting** CI workflows. Fixed the missing Firestore `query` import, duplicated CSS, XSS-prone inline JSON strings, broken crew avatar URLs, and blocking `alert()` dialogs. |

---

## Features

- **Interactive World Explorer** — Split-screen Leaflet map with dark/light CARTO tiles, color-coded category markers, instant search across city/country/crew/venue/tags, continent & category filters, sorting (Region, Top Rated, Upcoming, A–Z), Fit All Markers, and Geolocation.
- **Rich Spot Details** — Floor surface, entry fee, schedule, GPS coordinates, Google Maps **Get Directions**, **RSVP** counter, **Save to Favorites**, deep-link **Share** (`?spot=<id>`), and interactive **Community Reviews** with 1–5 star ratings.
- **Jam & Cypher Calendar** — Chronological timeline of dated battles and cyphers with regional filtering, RSVP toggle, and one-click `.ics` calendar export.
- **Crews Directory** — Searchable directory of legendary and community crews, Join/Leave membership state, and a **Register New Crew** flow.
- **Add Spot with Map Picker** — Click directly on the map to pin exact coordinates, add schedule or dated calendar event info, upload a cover image or paste a URL.
- **Breaker Profile & Dual Mode** — Works immediately offline with a **Local Breaker Profile** (`localStorage`), and automatically upgrades to **Google Sign-In + Firestore cloud sync** whenever Firebase env vars are provided.
- **Settings & Offline Portability** — Dark/Light mode toggle, 4 curated accent colors, live Firebase connection status, and full JSON export/import backup.

---

## Getting Started

### Prerequisites

- Node.js 20+ (Node 22 recommended)
- npm 10+

### Local Development

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Break Atlas runs immediately in **Local Mode** with all 25 curated global spots, 12 crews, and full `localStorage` persistence—no API keys required to develop or explore.

### Enabling Firebase (Auth, Firestore & Hosting)

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
2. Fill in your Firebase Web App credentials from the Firebase Console (`Project Settings → General → Your apps`):
   ```env
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=break-atlas.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=break-atlas
   VITE_FIREBASE_STORAGE_BUCKET=break-atlas.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```
3. In Firebase Console → **Authentication → Settings → Authorized domains**, make sure your deployment domain (and `localhost`) is authorized for Google Sign-In.
4. Deploy Firestore rules & Hosting:
   ```bash
   npm run build
   firebase deploy
   ```

### Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Type-check (`tsc -b`) and build production bundle to `dist/` |
| `npm run lint` | Run `oxlint` static analysis |
| `npm run preview` | Preview the production `dist/` build locally |

---

## License

MIT — see [LICENSE](./LICENSE).
