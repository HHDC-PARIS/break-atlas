import { useCallback, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Globe,
  Radio,
  RefreshCw,
  Rss,
  Search,
} from 'lucide-react';
import { useAtlas } from '../context/atlasContext';
import {
  CURATED_LIVE_FEED,
  PUBLIC_BREAKING_PORTALS,
  RSS_SOURCES,
  type RssFeedSource,
} from '../data/liveFeed';
import liveFeedSnapshotRaw from '../data/liveFeedSnapshot.json';
import type { FeedArticle, FeedSourceKey, FeedSourceType } from '../types';
import { PublicLinksBar, SafeImage } from './MediaWidgets';

type SourceFilter = 'all' | FeedSourceKey;
type SourceTypeFilter = 'All' | FeedSourceType;
type CategoryFilter = 'All' | FeedArticle['category'];

interface LiveFeedSnapshot {
  syncedAt?: string;
  sourcesActive?: number;
  items?: FeedArticle[];
}

const BUNDLED_SNAPSHOT = liveFeedSnapshotRaw as LiveFeedSnapshot;

interface Rss2JsonItem {
  title?: string;
  pubDate?: string;
  link?: string;
  guid?: string;
  thumbnail?: string;
  description?: string;
  enclosure?: { link?: string };
}

interface Rss2JsonResponse {
  status?: string;
  items?: Rss2JsonItem[];
}

function stripHtml(raw: string): string {
  return raw
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;|&#038;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#039;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function extractYoutubeThumb(url: string): string | undefined {
  const m =
    url.match(/[?&]v=([A-Za-z0-9_-]{11})/) ||
    url.match(/youtube\.com\/shorts\/([A-Za-z0-9_-]{11})/) ||
    url.match(/youtu\.be\/([A-Za-z0-9_-]{11})/);
  return m ? `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg` : undefined;
}

async function fetchRssSource(source: RssFeedSource, signal?: AbortSignal): Promise<FeedArticle[]> {
  const endpoint = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(
    source.rssUrl
  )}`;
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 5000);
  const onParentAbort = () => controller.abort();
  signal?.addEventListener('abort', onParentAbort);

  try {
    const res = await fetch(endpoint, { signal: controller.signal });
    if (!res.ok) return [];
    const data = (await res.json()) as Rss2JsonResponse;
    if (data.status !== 'ok' || !Array.isArray(data.items)) return [];

    return data.items.slice(0, 5).map((item, idx) => {
      const link = item.link || source.siteUrl;
      const cleanDesc = stripHtml(item.description || '');
      const pubTime = item.pubDate ? new Date(item.pubDate) : new Date();
      const publishedAt = Number.isNaN(pubTime.getTime())
        ? new Date().toISOString()
        : pubTime.toISOString();

      const thumb =
        item.thumbnail ||
        item.enclosure?.link ||
        extractYoutubeThumb(link) ||
        undefined;

      return {
        id: `live-${source.key}-${idx}-${encodeURIComponent((item.guid || link).slice(-20))}`,
        title: stripHtml(item.title || `${source.name} Update`),
        summary:
          cleanDesc.length > 210
            ? `${cleanDesc.slice(0, 207)}...`
            : cleanDesc || `Latest breaking dispatch from ${source.name}.`,
        url: link,
        source: source.name,
        sourceKey: source.key,
        sourceType: source.sourceType,
        category: source.category,
        publishedAt,
        image: thumb,
        website: source.siteUrl,
        youtube: source.youtube || (link.includes('youtube.com') ? link : undefined),
        instagram: source.instagram,
      };
    });
  } catch {
    return [];
  } finally {
    window.clearTimeout(timeout);
    signal?.removeEventListener('abort', onParentAbort);
  }
}

function buildOpmlXml(origin: string): string {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const outlines = [
    `<outline type="rss" text="Break Atlas — Worldwide Breaking Wire" title="Break Atlas — Worldwide Breaking Wire" xmlUrl="${esc(
      `${origin}/rss.xml`
    )}" htmlUrl="${esc(origin)}" />`,
    ...RSS_SOURCES.map(
      (src) =>
        `<outline type="rss" text="${esc(src.name)}" title="${esc(src.name)}" xmlUrl="${esc(
          src.rssUrl
        )}" htmlUrl="${esc(src.siteUrl)}" />`
    ),
  ].join('\n      ');

  return `<?xml version="1.0" encoding="UTF-8"?>
<opml version="2.0">
  <head>
    <title>Break Atlas — Multi-Source Breaking RSS Bundle</title>
    <dateCreated>${new Date().toUTCString()}</dateCreated>
  </head>
  <body>
    <outline text="Breaking News, Battles &amp; Media" title="Breaking News, Battles &amp; Media">
      ${outlines}
    </outline>
  </body>
</opml>
`;
}

function formatDispatchDate(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return 'Recent';
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatSyncLabel(iso?: string): string {
  if (!iso) return 'Synced';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return 'Synced';
  return dt.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function LiveFeedView() {
  const { pushToast } = useAtlas();
  const [liveItems, setLiveItems] = useState<FeedArticle[]>(
    () => BUNDLED_SNAPSHOT.items || []
  );
  const [syncing, setSyncing] = useState(false);
  const [activeSourcesCount, setActiveSourcesCount] = useState(
    () => BUNDLED_SNAPSHOT.sourcesActive || RSS_SOURCES.length
  );
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(() =>
    formatSyncLabel(BUNDLED_SNAPSHOT.syncedAt)
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [sourceTypeFilter, setSourceTypeFilter] = useState<SourceTypeFilter>('All');
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All');

  const handleManualRefresh = useCallback(async () => {
    setSyncing(true);
    try {
      const rssResults = await Promise.all(
        RSS_SOURCES.slice(0, 3).map((src) => fetchRssSource(src))
      );
      const freshRss = rssResults.flat();
      const baseItems = BUNDLED_SNAPSHOT.items || [];
      const merged = [...freshRss, ...baseItems];
      if (merged.length > 0) {
        setLiveItems(merged);
        const liveChannels = new Set(merged.map((m) => m.sourceKey)).size;
        setActiveSourcesCount(liveChannels);
      }
      setLastSyncedAt(
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      );
      pushToast('Live Breaking feeds refreshed across multi-source RSS channels', 'success');
    } finally {
      setSyncing(false);
    }
  }, [pushToast]);

  const combinedArticles = useMemo(() => {
    const seen = new Set<string>();
    const all: FeedArticle[] = [];

    for (const item of [...liveItems, ...CURATED_LIVE_FEED]) {
      const key = `${item.url.toLowerCase().replace(/\/+$/, '')}|${item.title
        .toLowerCase()
        .slice(0, 36)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      all.push(item);
    }

    return all.sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );
  }, [liveItems]);

  const filteredArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return combinedArticles.filter((a) => {
      if (sourceTypeFilter !== 'All' && a.sourceType !== sourceTypeFilter) return false;
      if (sourceFilter !== 'all' && a.sourceKey !== sourceFilter) return false;
      if (categoryFilter !== 'All' && a.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.source.toLowerCase().includes(q) ||
        a.sourceType.toLowerCase().includes(q) ||
        (a.instagram && a.instagram.toLowerCase().includes(q))
      );
    });
  }, [combinedArticles, search, sourceTypeFilter, sourceFilter, categoryFilter]);

  const atlasRssUrl = `${window.location.origin}/rss.xml`;

  const handleCopyUrl = async (url: string, key: string, label: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedKey(key);
      pushToast(`Copied ${label} RSS link`, 'success');
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      pushToast(url, 'info');
    }
  };

  const handleDownloadOpml = () => {
    const xml = buildOpmlXml(window.location.origin);
    const blob = new Blob([xml], { type: 'text/x-opml+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'break-atlas-rss-feeds.opml';
    a.click();
    URL.revokeObjectURL(url);
    pushToast(`Downloaded OPML bundle (${RSS_SOURCES.length + 1} Breaking RSS feeds)`, 'success');
  };

  return (
    <main className="page-shell">
      <div className="page-header">
        <div>
          <h1>Live Feed &amp; Breaking RSS</h1>
          <p className="page-subtitle">
            Multi-source public breaking wire aggregating federations (WDSF), battle portals
            (and8.dance), video channels (Red Bull BC One, Stance), independent journalism (Dance
            Mogul Magazine), battle series (Undisputed), and hip-hop cultural hubs (La Place).
          </p>
        </div>

        <button
          id="refresh-rss-btn"
          className="btn"
          disabled={syncing}
          onClick={() => void handleManualRefresh()}
        >
          <RefreshCw size={15} className={syncing ? 'spin-icon' : ''} />
          {syncing ? 'Syncing Feeds...' : 'Refresh Live RSS'}
        </button>
      </div>

      {/* RSS Syndication & Reader Controls */}
      <section className="live-rss-banner" aria-label="Break Atlas RSS Feed">
        <div className="live-rss-banner-info">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span className="rss-status-badge">
              <Radio size={13} />
              {activeSourcesCount > 0
                ? `${activeSourcesCount} Multi-Source Feeds Synced · ${combinedArticles.length} Dispatches`
                : `${combinedArticles.length} Breaking Dispatches Active`}
            </span>
            {lastSyncedAt && (
              <span className="rss-sync-time">Synced {lastSyncedAt}</span>
            )}
          </div>
          <h2>Subscribe via RSS 2.0, JSON Feed, or OPML</h2>
          <p>
            Follow Breaking without relying on social algorithms — import Break Atlas and all{' '}
            {RSS_SOURCES.length} official RSS/Atom feeds directly into Feedly, NetNewsWire,
            Inoreader, or Discord webhooks.
          </p>
          <code className="rss-url-pill">{atlasRssUrl}</code>
        </div>

        <div className="live-rss-banner-actions">
          <button
            id="copy-atlas-rss-btn"
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => void handleCopyUrl(atlasRssUrl, 'atlas', 'Break Atlas')}
          >
            {copiedKey === 'atlas' ? <Check size={14} /> : <Copy size={14} />}
            {copiedKey === 'atlas' ? 'Copied' : 'Copy RSS URL'}
          </button>

          <a
            id="open-atlas-rss-link"
            href="/rss.xml"
            target="_blank"
            rel="noreferrer"
            className="btn btn-sm"
          >
            <Rss size={14} /> Open /rss.xml
          </a>

          <button
            id="download-opml-btn"
            type="button"
            className="btn btn-sm"
            onClick={handleDownloadOpml}
          >
            <Download size={14} /> Export OPML ({RSS_SOURCES.length + 1})
          </button>
        </div>
      </section>

      {/* Search & Topic Filters */}
      <div
        style={{
          display: 'flex',
          gap: 10,
          marginBottom: 12,
          flexWrap: 'wrap',
          alignItems: 'center',
        }}
      >
        <div className="search-box" style={{ flex: '1 1 260px' }}>
          <Search size={16} />
          <input
            id="live-feed-search"
            type="search"
            className="search-input"
            placeholder="Search breaking news, WDSF results, YouTube drops, and8 events..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="chip-row">
          {(
            ['All', 'Results', 'Calendar', 'Announcement', 'Video', 'Culture'] as CategoryFilter[]
          ).map((cat) => (
            <button
              key={cat}
              className={`chip ${categoryFilter === cat ? 'active' : ''}`}
              onClick={() => setCategoryFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Source Type & Publisher Chips */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
          marginBottom: 22,
        }}
      >
        <div className="chip-row">
          {(
            [
              'All',
              'Federation',
              'Event Portal',
              'Journalism',
              'Video',
              'Battle Series',
              'Cultural Hub',
            ] as SourceTypeFilter[]
          ).map((st) => (
            <button
              key={st}
              className={`chip compact ${sourceTypeFilter === st ? 'active' : ''}`}
              onClick={() => setSourceTypeFilter(st)}
            >
              {st === 'All' ? `All Source Types (${combinedArticles.length})` : st}
            </button>
          ))}
        </div>

        <select
          id="live-feed-publisher-select"
          className="select-control compact"
          style={{ width: 'auto', minWidth: 180 }}
          aria-label="Filter by publisher"
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value as SourceFilter)}
        >
          <option value="all">All Publishers</option>
          <option value="wdsf">WDSF Breaking Newsroom</option>
          <option value="and8">and8.dance Event Portal</option>
          <option value="redbull">Red Bull BC One</option>
          <option value="stance">Stance Elements</option>
          <option value="dancemogul">Dance Mogul Magazine</option>
          <option value="undisputed">Undisputed Masters</option>
          <option value="laplace">La Place Paris</option>
          <option value="wire">Break Atlas Wire</option>
        </select>
      </div>

      {/* Main Live Feed Articles */}
      {filteredArticles.length === 0 ? (
        <div className="empty-state">
          <Rss size={36} />
          <h3>No dispatches match your filter</h3>
          <p>Try clearing your search or switching back to All Source Types.</p>
          <button
            className="btn"
            onClick={() => {
              setSearch('');
              setSourceTypeFilter('All');
              setSourceFilter('all');
              setCategoryFilter('All');
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="feed-grid">
          {filteredArticles.map((article) => (
            <article key={article.id} className="feed-card">
              <div className="feed-card-media">
                <SafeImage
                  src={article.image || ''}
                  alt={article.title}
                  monogram={article.sourceKey.slice(0, 3).toUpperCase()}
                />
                <div className="spot-card-scrim" aria-hidden="true" />
                <span className="feed-cat-pill">{article.category}</span>
                <span className="feed-type-pill">{article.sourceType}</span>
              </div>

              <div className="feed-card-body">
                <div className="feed-meta-top">
                  <span className="feed-source-label">{article.source}</span>
                  <time className="feed-date" dateTime={article.publishedAt}>
                    {formatDispatchDate(article.publishedAt)}
                  </time>
                </div>

                <h2 className="feed-card-title">
                  <a href={article.url} target="_blank" rel="noreferrer">
                    {article.title}
                  </a>
                </h2>

                <p className="feed-card-summary">{article.summary}</p>

                <div className="feed-card-footer">
                  <PublicLinksBar
                    website={article.website}
                    registrationUrl={article.registrationUrl}
                    youtube={article.youtube}
                    instagram={article.instagram}
                    compact
                    maxLinks={2}
                  />
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-sm"
                    style={{ flexShrink: 0 }}
                  >
                    <ExternalLink size={13} />
                    {article.category === 'Video' ? 'Watch' : 'Open'}
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Official Breaking RSS & Atom Channels Directory */}
      <section className="rss-directory-section" aria-label="Official RSS Channels">
        <div style={{ marginBottom: 14 }}>
          <h2 style={{ fontSize: '1.2rem', marginBottom: 4 }}>
            Live RSS &amp; Atom Syndication Channels ({RSS_SOURCES.length})
          </h2>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
            Verified XML feeds synced by Break Atlas across federations, video channels,
            journalism, battle series, and hip-hop centers.
          </p>
        </div>

        <div className="rss-sources-grid">
          {RSS_SOURCES.map((src) => (
            <div key={src.key} className="rss-source-card">
              <div className="rss-source-head">
                <div>
                  <h3>{src.name}</h3>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <span className="mini-pill">{src.sourceType}</span>
                    <span className="mini-pill">{src.category}</span>
                  </div>
                </div>
              </div>

              <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                {src.description}
              </p>

              <code className="rss-source-url">{src.rssUrl}</code>

              <PublicLinksBar
                website={src.siteUrl}
                youtube={src.youtube}
                instagram={src.instagram}
                compact
              />

              <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => void handleCopyUrl(src.rssUrl, src.key, src.name)}
                >
                  {copiedKey === src.key ? <Check size={13} /> : <Copy size={13} />}
                  {copiedKey === src.key ? 'Copied' : 'Copy RSS'}
                </button>
                <a
                  href={src.siteUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-sm btn-ghost"
                >
                  <ExternalLink size={13} /> Visit
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Authoritative Breaking Portals, Brackets & Rankings */}
      <section className="rss-directory-section" aria-label="Global Breaking Data Portals">
        <div style={{ marginBottom: 14 }}>
          <h2 style={{ fontSize: '1.2rem', marginBottom: 4 }}>
            Global Breaking Portals, Brackets &amp; Rankings ({PUBLIC_BREAKING_PORTALS.length})
          </h2>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
            Public competition databases, live judging brackets, world rankings, and festival hubs
            used to verify Break Atlas listings.
          </p>
        </div>

        <div className="rss-sources-grid">
          {PUBLIC_BREAKING_PORTALS.map((portal) => (
            <div key={portal.name} className="rss-source-card">
              <div>
                <h3 style={{ fontSize: '0.94rem', marginBottom: 4 }}>{portal.name}</h3>
                <span className="mini-pill">{portal.type}</span>
              </div>

              <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                {portal.description}
              </p>

              <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
                <PublicLinksBar
                  website={portal.url}
                  youtube={portal.youtube}
                  instagram={portal.instagram}
                  compact
                />
                <a
                  href={portal.url}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-sm"
                  style={{ width: '100%' }}
                >
                  <Globe size={13} /> Open Portal
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
