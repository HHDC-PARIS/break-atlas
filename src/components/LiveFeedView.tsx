import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Radio,
  RefreshCw,
  Rss,
  Search,
} from 'lucide-react';
import { useAtlas } from '../context/atlasContext';
import {
  CURATED_LIVE_FEED,
  RSS_SOURCES,
  type RssFeedSource,
} from '../data/liveFeed';
import type { FeedArticle } from '../types';
import { InstagramPill, SafeImage } from './MediaWidgets';

type SourceFilter = 'all' | FeedArticle['sourceKey'];
type CategoryFilter = 'All' | FeedArticle['category'];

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
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function extractYoutubeThumb(url: string): string | undefined {
  const m = url.match(/[?&]v=([A-Za-z0-9_-]{11})/) || url.match(/youtu\.be\/([A-Za-z0-9_-]{11})/);
  return m ? `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg` : undefined;
}

async function fetchRssSource(source: RssFeedSource, signal?: AbortSignal): Promise<FeedArticle[]> {
  const endpoint = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(
    source.rssUrl
  )}`;
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 5500);
  const onParentAbort = () => controller.abort();
  signal?.addEventListener('abort', onParentAbort);

  try {
    const res = await fetch(endpoint, { signal: controller.signal });
    if (!res.ok) return [];
    const data = (await res.json()) as Rss2JsonResponse;
    if (data.status !== 'ok' || !Array.isArray(data.items)) return [];

    return data.items.slice(0, 6).map((item, idx) => {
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
        id: `live-${source.key}-${idx}-${encodeURIComponent((item.guid || link).slice(-24))}`,
        title: stripHtml(item.title || `${source.name} Update`),
        summary:
          cleanDesc.length > 220
            ? `${cleanDesc.slice(0, 217)}...`
            : cleanDesc || `Latest breaking dispatch from ${source.name}.`,
        url: link,
        source: source.name,
        sourceKey: source.key,
        category: source.category,
        publishedAt,
        image: thumb,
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
    <title>Break Atlas — Official Breaking RSS Bundle</title>
    <dateCreated>${new Date().toUTCString()}</dateCreated>
  </head>
  <body>
    <outline text="Breaking News &amp; Battles" title="Breaking News &amp; Battles">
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

export function LiveFeedView() {
  const { pushToast } = useAtlas();
  const [liveItems, setLiveItems] = useState<FeedArticle[]>([]);
  const [syncing, setSyncing] = useState(true);
  const [liveSourcesCount, setLiveSourcesCount] = useState(0);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All');

  const handleManualRefresh = useCallback(async () => {
    setSyncing(true);
    try {
      const results = await Promise.all(
        RSS_SOURCES.map((src) => fetchRssSource(src))
      );
      setLiveItems(results.flat());
      setLiveSourcesCount(results.filter((arr) => arr.length > 0).length);
      setLastSyncedAt(
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      );
    } finally {
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all(RSS_SOURCES.map((src) => fetchRssSource(src, controller.signal)))
      .then((results) => {
        if (controller.signal.aborted) return;
        setLiveItems(results.flat());
        setLiveSourcesCount(results.filter((arr) => arr.length > 0).length);
        setLastSyncedAt(
          new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setSyncing(false);
      });
    return () => controller.abort();
  }, []);

  const combinedArticles = useMemo(() => {
    const seen = new Set<string>();
    const all: FeedArticle[] = [];

    for (const item of [...liveItems, ...CURATED_LIVE_FEED]) {
      const key = `${item.url.toLowerCase().replace(/\/+$/, '')}|${item.title
        .toLowerCase()
        .slice(0, 40)}`;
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
      if (sourceFilter !== 'all' && a.sourceKey !== sourceFilter) return false;
      if (categoryFilter !== 'All' && a.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.source.toLowerCase().includes(q) ||
        (a.instagram && a.instagram.toLowerCase().includes(q))
      );
    });
  }, [combinedArticles, search, sourceFilter, categoryFilter]);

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
    pushToast('Downloaded OPML bundle (5 Breaking RSS channels)', 'success');
  };

  return (
    <main className="page-shell">
      <div className="page-header">
        <div>
          <h1>Live Feed &amp; Breaking RSS</h1>
          <p className="page-subtitle">
            Real-time breaking news, competition results, battle drops &amp; official RSS
            syndication across WDSF, Red Bull BC One, Stance, and Undisputed.
          </p>
        </div>

        <button
          id="refresh-rss-btn"
          className="btn"
          disabled={syncing}
          onClick={handleManualRefresh}
        >
          <RefreshCw size={15} className={syncing ? 'spin-icon' : ''} />
          {syncing ? 'Syncing RSS...' : 'Refresh Live RSS'}
        </button>
      </div>

      {/* RSS Syndication & Reader Controls */}
      <section className="live-rss-banner" aria-label="Break Atlas RSS Feed">
        <div className="live-rss-banner-info">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span className="rss-status-badge">
              <Radio size={13} />
              {liveSourcesCount > 0
                ? `Live RSS Connected (${liveSourcesCount}/${RSS_SOURCES.length} feeds)`
                : 'Break Atlas Wire Active'}
            </span>
            {lastSyncedAt && (
              <span className="rss-sync-time">Updated {lastSyncedAt}</span>
            )}
          </div>
          <h2>Subscribe via RSS 2.0 or OPML</h2>
          <p>
            Plug Break Atlas straight into Feedly, NetNewsWire, Inoreader, or Discord webhooks
            for automatic battle announcements and world championship updates.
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
            <Download size={14} /> Export OPML
          </button>
        </div>
      </section>

      {/* Filter Bar */}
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
            placeholder="Search breaking news, results, battles, crews..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="chip-row">
          {(['All', 'Results', 'Announcement', 'Video', 'Culture'] as CategoryFilter[]).map(
            (cat) => (
              <button
                key={cat}
                className={`chip ${categoryFilter === cat ? 'active' : ''}`}
                onClick={() => setCategoryFilter(cat)}
              >
                {cat}
              </button>
            )
          )}
        </div>
      </div>

      <div className="chip-row" style={{ marginBottom: 22 }}>
        {(
          [
            ['all', `All Sources (${combinedArticles.length})`],
            ['wdsf', 'WDSF Breaking'],
            ['redbull', 'Red Bull BC One'],
            ['stance', 'Stance Elements'],
            ['undisputed', 'Undisputed Masters'],
            ['wire', 'Break Atlas Wire'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            className={`chip compact ${sourceFilter === key ? 'active' : ''}`}
            onClick={() => setSourceFilter(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Main Live Feed Articles */}
      {filteredArticles.length === 0 ? (
        <div className="empty-state">
          <Rss size={36} />
          <h3>No dispatches match your filter</h3>
          <p>Try clearing your search or switching back to All Sources.</p>
          <button
            className="btn"
            onClick={() => {
              setSearch('');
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
                  <div>
                    {article.instagram && (
                      <InstagramPill handle={article.instagram} compact />
                    )}
                  </div>
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-sm"
                  >
                    <ExternalLink size={13} />
                    {article.category === 'Video' ? 'Watch' : 'Read'}
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Official Breaking RSS Channels Directory */}
      <section className="rss-directory-section" aria-label="Official RSS Channels">
        <div style={{ marginBottom: 14 }}>
          <h2 style={{ fontSize: '1.2rem', marginBottom: 4 }}>
            Official Breaking RSS &amp; Atom Channels
          </h2>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
            Direct syndication endpoints monitored by Break Atlas. Copy any URL into your feed
            reader or follow each organizer on Instagram.
          </p>
        </div>

        <div className="rss-sources-grid">
          {RSS_SOURCES.map((src) => (
            <div key={src.key} className="rss-source-card">
              <div className="rss-source-head">
                <div>
                  <h3>{src.name}</h3>
                  <span className="mini-pill">{src.category}</span>
                </div>
                <InstagramPill handle={src.instagram} compact />
              </div>

              <code className="rss-source-url">{src.rssUrl}</code>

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
                  <ExternalLink size={13} /> Channel
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
