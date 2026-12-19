import { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Crosshair,
  Globe,
  Heart,
  MapPin,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  SlidersHorizontal,
  Star,
  Users,
  X,
} from 'lucide-react';
import { useAtlas } from '../context/atlasContext';
import { getAverageRating } from '../services/storage';
import type { Continent, SortMode, Spot, SpotType } from '../types';
import { resolveMediaUrl } from '../data/media';
import { MapCanvas } from './MapCanvas';
import { EntityLogo, PublicLinksBar, SafeImage } from './MediaWidgets';

const CONTINENTS: ('All' | Continent)[] = [
  'All',
  'Europe',
  'Asia',
  'North America',
  'South America',
  'Africa',
  'Oceania',
];

const TYPE_LABELS: Record<SpotType, string> = {
  spot: 'Training',
  jam: 'Battle',
  cypher: 'Cypher',
};

export function ExploreView() {
  const {
    spots,
    favorites,
    toggleFavorite,
    selectedSpot,
    setSelectedSpot,
    focusOnSpot,
    isPickingLocation,
  } = useAtlas();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(true);
  const [queryText, setQueryText] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | SpotType>('all');
  const [continentFilter, setContinentFilter] = useState<'All' | Continent>('All');
  const [sortMode, setSortMode] = useState<SortMode>('region');
  const [hoveredSpotId, setHoveredSpotId] = useState<string | null>(null);

  // Close drawer with Escape (when no modal is open)
  useEffect(() => {
    if (!drawerOpen || selectedSpot) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen, selectedSpot]);

  const counts = useMemo(
    () => ({
      all: spots.length,
      spot: spots.filter((s) => s.type === 'spot').length,
      jam: spots.filter((s) => s.type === 'jam').length,
      cypher: spots.filter((s) => s.type === 'cypher').length,
    }),
    [spots]
  );

  const filteredSpots = useMemo(() => {
    const q = queryText.trim().toLowerCase();

    const list = spots.filter((s) => {
      if (typeFilter !== 'all' && s.type !== typeFilter) return false;
      if (continentFilter !== 'All' && s.continent !== continentFilter) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.city.toLowerCase().includes(q) ||
        s.country.toLowerCase().includes(q) ||
        s.crew.toLowerCase().includes(q) ||
        (s.instagram && s.instagram.toLowerCase().includes(q)) ||
        (s.venue && s.venue.toLowerCase().includes(q)) ||
        (s.categories && s.categories.some((c) => c.toLowerCase().includes(q))) ||
        s.tags.some((t) => t.toLowerCase().includes(q))
      );
    });

    return [...list].sort((a, b) => {
      if (sortMode === 'rating') {
        return getAverageRating(b.reviews) - getAverageRating(a.reviews);
      }
      if (sortMode === 'upcoming') {
        const da = a.eventDate ? new Date(a.eventDate).getTime() : Number.MAX_SAFE_INTEGER;
        const db = b.eventDate ? new Date(b.eventDate).getTime() : Number.MAX_SAFE_INTEGER;
        return da - db;
      }
      if (sortMode === 'name') {
        return a.title.localeCompare(b.title);
      }
      if (a.continent !== b.continent) return a.continent.localeCompare(b.continent);
      if (a.country !== b.country) return a.country.localeCompare(b.country);
      return a.title.localeCompare(b.title);
    });
  }, [spots, queryText, typeFilter, continentFilter, sortMode]);

  const activeFiltersCount =
    (typeFilter !== 'all' ? 1 : 0) +
    (continentFilter !== 'All' ? 1 : 0) +
    (queryText.trim() ? 1 : 0);

  const isDrawerVisible = drawerOpen && !isPickingLocation;

  return (
    <main className="explore-canvas-layout">
      <MapCanvas
        spots={filteredSpots}
        activeSpotId={hoveredSpotId || selectedSpot?.id || null}
      />

      {/* Floating on-demand Explore launcher when drawer is hidden */}
      {!isDrawerVisible && !isPickingLocation && (
        <div className="map-launcher-bar" role="region" aria-label="Explore controls">
          <button
            id="open-explore-drawer-btn"
            type="button"
            className="map-launcher-btn"
            onClick={() => setDrawerOpen(true)}
          >
            <span className="map-launcher-thumbs" aria-hidden="true">
              {filteredSpots.slice(0, 3).map((s) => (
                <img
                  key={s.id}
                  src={resolveMediaUrl(s.image)}
                  alt=""
                  className="map-launcher-thumb"
                />
              ))}
            </span>
            <PanelLeftOpen size={15} />
            <span>Explore Atlas</span>
            <span className="map-launcher-count">
              {filteredSpots.length}
            </span>
          </button>

          <div className="map-quick-search">
            <Search size={14} />
            <input
              id="map-quick-search-input"
              type="search"
              placeholder="Search battle, spot, city..."
              value={queryText}
              onFocus={() => setDrawerOpen(true)}
              onChange={(e) => {
                setQueryText(e.target.value);
                if (!drawerOpen) setDrawerOpen(true);
              }}
            />
          </div>

          {activeFiltersCount > 0 && (
            <button
              type="button"
              className="map-launcher-clear"
              title="Reset active filters"
              onClick={() => {
                setQueryText('');
                setTypeFilter('all');
                setContinentFilter('All');
              }}
            >
              <X size={13} /> Clear
            </button>
          )}
        </div>
      )}

      {/* Collapsible compact Explore Atlas overlay drawer */}
      {isDrawerVisible && (
        <aside
          id="explore-drawer"
          className="explore-drawer"
          aria-label="Explore Atlas directory"
        >
          <div className="explore-drawer-header">
            <div className="explore-drawer-title-group">
              <h1>Explore Atlas</h1>
              <span className="spot-counter">
                {filteredSpots.length}/{spots.length}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <button
                id="toggle-filters-btn"
                type="button"
                className={`drawer-icon-btn ${filtersOpen ? 'active' : ''}`}
                title={filtersOpen ? 'Hide filters' : 'Show filters'}
                aria-label={filtersOpen ? 'Hide filters' : 'Show filters'}
                onClick={() => setFiltersOpen((v) => !v)}
              >
                <SlidersHorizontal size={15} />
              </button>
              <button
                id="close-explore-drawer-btn"
                type="button"
                className="drawer-icon-btn"
                title="Hide Explore Atlas panel"
                aria-label="Hide Explore Atlas panel"
                onClick={() => setDrawerOpen(false)}
              >
                <PanelLeftClose size={16} />
              </button>
            </div>
          </div>

          <div className="explore-drawer-controls">
            <div className="search-box compact">
              <Search size={14} />
              <input
                id="explore-search-input"
                type="search"
                className="search-input compact"
                placeholder="Search battle, spot, city, crew..."
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
              />
              {queryText && (
                <button
                  type="button"
                  className="search-clear"
                  aria-label="Clear search"
                  onClick={() => setQueryText('')}
                >
                  <X size={13} />
                </button>
              )}
            </div>

            {filtersOpen && (
              <>
                <div className="chip-row compact" role="group" aria-label="Filter by spot type">
                  <button
                    id="filter-all"
                    className={`chip compact ${typeFilter === 'all' ? 'active' : ''}`}
                    onClick={() => setTypeFilter('all')}
                  >
                    All ({counts.all})
                  </button>
                  <button
                    id="filter-jam"
                    className={`chip compact ${typeFilter === 'jam' ? 'active' : ''}`}
                    onClick={() => setTypeFilter('jam')}
                  >
                    <span className="chip-dot" style={{ background: 'var(--type-jam)' }} />
                    Battles ({counts.jam})
                  </button>
                  <button
                    id="filter-spot"
                    className={`chip compact ${typeFilter === 'spot' ? 'active' : ''}`}
                    onClick={() => setTypeFilter('spot')}
                  >
                    <span className="chip-dot" style={{ background: 'var(--type-spot)' }} />
                    Spots ({counts.spot})
                  </button>
                  <button
                    id="filter-cypher"
                    className={`chip compact ${typeFilter === 'cypher' ? 'active' : ''}`}
                    onClick={() => setTypeFilter('cypher')}
                  >
                    <span className="chip-dot" style={{ background: 'var(--type-cypher)' }} />
                    Cyphers ({counts.cypher})
                  </button>
                </div>

                <div className="filter-select-row">
                  <select
                    id="continent-select"
                    className="select-control compact"
                    aria-label="Filter by continent"
                    value={continentFilter}
                    onChange={(e) => setContinentFilter(e.target.value as 'All' | Continent)}
                  >
                    {CONTINENTS.map((c) => (
                      <option key={c} value={c}>
                        {c === 'All' ? 'All Regions' : c}
                      </option>
                    ))}
                  </select>

                  <select
                    id="sort-select"
                    className="select-control compact"
                    aria-label="Sort spots"
                    value={sortMode}
                    onChange={(e) => setSortMode(e.target.value as SortMode)}
                  >
                    <option value="region">By Region</option>
                    <option value="upcoming">Next Event</option>
                    <option value="rating">Top Rated</option>
                    <option value="name">Name A–Z</option>
                  </select>
                </div>
              </>
            )}
          </div>

          <div className="explore-drawer-feed">
            {filteredSpots.length === 0 ? (
              <div className="empty-state" style={{ padding: '28px 16px' }}>
                <Globe size={28} />
                <h3>No listings found</h3>
                <p style={{ fontSize: '0.82rem' }}>
                  Try clearing your search or switching regions.
                </p>
                <button
                  className="btn btn-sm"
                  onClick={() => {
                    setQueryText('');
                    setTypeFilter('all');
                    setContinentFilter('All');
                  }}
                >
                  Reset filters
                </button>
              </div>
            ) : sortMode === 'region' ? (
              <GroupedCompactFeed
                spots={filteredSpots}
                favorites={favorites}
                onSelect={(spot) => {
                  setSelectedSpot(spot);
                  focusOnSpot(spot);
                }}
                onFocusMap={(spot) => {
                  focusOnSpot(spot);
                  if (window.innerWidth < 760) setDrawerOpen(false);
                }}
                onToggleFavorite={toggleFavorite}
                onHover={setHoveredSpotId}
              />
            ) : (
              filteredSpots.map((spot) => (
                <CompactSpotRow
                  key={spot.id}
                  spot={spot}
                  isFav={favorites.includes(spot.id)}
                  onSelect={() => {
                    setSelectedSpot(spot);
                    focusOnSpot(spot);
                  }}
                  onFocusMap={() => {
                    focusOnSpot(spot);
                    if (window.innerWidth < 760) setDrawerOpen(false);
                  }}
                  onToggleFavorite={() => toggleFavorite(spot.id)}
                  onHover={setHoveredSpotId}
                />
              ))
            )}
          </div>
        </aside>
      )}
    </main>
  );
}

function GroupedCompactFeed({
  spots,
  favorites,
  onSelect,
  onFocusMap,
  onToggleFavorite,
  onHover,
}: {
  spots: Spot[];
  favorites: string[];
  onSelect: (spot: Spot) => void;
  onFocusMap: (spot: Spot) => void;
  onToggleFavorite: (id: string) => void;
  onHover: (id: string | null) => void;
}) {
  const byContinent = new Map<string, Spot[]>();
  for (const spot of spots) {
    const arr = byContinent.get(spot.continent) || [];
    arr.push(spot);
    byContinent.set(spot.continent, arr);
  }

  return (
    <>
      {Array.from(byContinent.entries()).map(([continent, regionSpots]) => (
        <div key={continent}>
          <div className="region-heading compact">
            <span className="region-title">{continent}</span>
            <span className="region-count">{regionSpots.length}</span>
          </div>

          {regionSpots.map((spot) => (
            <CompactSpotRow
              key={spot.id}
              spot={spot}
              isFav={favorites.includes(spot.id)}
              onSelect={() => onSelect(spot)}
              onFocusMap={() => onFocusMap(spot)}
              onToggleFavorite={() => onToggleFavorite(spot.id)}
              onHover={onHover}
            />
          ))}
        </div>
      ))}
    </>
  );
}

function CompactSpotRow({
  spot,
  isFav,
  onSelect,
  onFocusMap,
  onToggleFavorite,
  onHover,
}: {
  spot: Spot;
  isFav: boolean;
  onSelect: () => void;
  onFocusMap: () => void;
  onToggleFavorite: () => void;
  onHover?: (id: string | null) => void;
}) {
  const avgRating = getAverageRating(spot.reviews);

  return (
    <article
      className="compact-spot-row"
      onClick={onSelect}
      onMouseEnter={() => onHover?.(spot.id)}
      onMouseLeave={() => onHover?.(null)}
    >
      <div className="compact-spot-thumb">
        <SafeImage src={spot.image} alt={spot.title} monogram={spot.logoMonogram} />
        <span className="compact-logo-corner">
          <EntityLogo
            logoUrl={spot.logoUrl}
            monogram={spot.logoMonogram}
            name={spot.title}
            size="sm"
          />
        </span>
      </div>

      <div className="compact-spot-info">
        <div className="compact-spot-top">
          <span className={`type-badge micro ${spot.type}`}>
            {TYPE_LABELS[spot.type]}
          </span>
          {avgRating > 0 && (
            <span className="rating-pill" style={{ fontSize: '0.7rem' }}>
              <Star size={11} fill="currentColor" />
              {avgRating.toFixed(1)}
            </span>
          )}
          <button
            type="button"
            className={`compact-fav-btn ${isFav ? 'active' : ''}`}
            aria-label={isFav ? `Remove ${spot.title} from favorites` : `Save ${spot.title} to favorites`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite();
            }}
          >
            <Heart size={13} fill={isFav ? 'currentColor' : 'none'} />
          </button>
        </div>

        <h2 className="compact-spot-title">{spot.title}</h2>

        <div className="compact-spot-meta">
          <MapPin size={12} />
          <span>
            {spot.city}, {spot.country}
          </span>
        </div>

        <div className="compact-spot-bottom">
          <span className="compact-spot-schedule">{spot.schedule}</span>
          <button
            type="button"
            className="inline-locate-btn micro"
            title="Show on map"
            onClick={(e) => {
              e.stopPropagation();
              onFocusMap();
            }}
          >
            <Crosshair size={11} /> Pin
          </button>
        </div>
      </div>
    </article>
  );
}

export function SpotFeedCard({
  spot,
  isFav,
  onSelect,
  onFocusMap,
  onToggleFavorite,
  onHover,
}: {
  spot: Spot;
  isFav: boolean;
  onSelect: () => void;
  onFocusMap?: () => void;
  onToggleFavorite: () => void;
  onHover?: (id: string | null) => void;
}) {
  const avgRating = getAverageRating(spot.reviews);

  return (
    <article
      className="spot-card"
      onClick={onSelect}
      onMouseEnter={() => onHover?.(spot.id)}
      onMouseLeave={() => onHover?.(null)}
    >
      <div className="spot-card-media">
        <SafeImage src={spot.image} alt={spot.title} monogram={spot.logoMonogram} />
        <div className="spot-card-scrim" aria-hidden="true" />

        <div className="spot-card-overlay-top">
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <span className={`type-badge ${spot.type}`}>{TYPE_LABELS[spot.type]}</span>
            {spot.tier === 'World Championship' && (
              <span className="tier-badge">World Final</span>
            )}
          </div>
          <button
            type="button"
            className={`fav-icon-btn ${isFav ? 'active' : ''}`}
            aria-label={
              isFav
                ? `Remove ${spot.title} from favorites`
                : `Save ${spot.title} to favorites`
            }
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite();
            }}
          >
            <Heart size={16} fill={isFav ? 'currentColor' : 'none'} />
          </button>
        </div>

        <div className="spot-card-logo-anchor">
          <EntityLogo
            logoUrl={spot.logoUrl}
            monogram={spot.logoMonogram}
            name={spot.title}
            size="md"
          />
        </div>
      </div>

      <div className="spot-card-body">
        <div className="spot-card-title-row">
          <h2 className="spot-card-title">{spot.title}</h2>
          {avgRating > 0 && (
            <span className="rating-pill" title={`${spot.reviews.length} reviews`}>
              <Star size={12} fill="currentColor" />
              {avgRating.toFixed(1)}
            </span>
          )}
        </div>

        <div className="spot-meta-line">
          <MapPin size={14} />
          <span>
            {spot.city}, {spot.country}
          </span>
        </div>

        <div className="spot-meta-line">
          <Calendar size={14} />
          <span>{spot.schedule}</span>
        </div>

        {spot.categories && spot.categories.length > 0 && (
          <div className="mini-pill-row">
            {spot.categories.slice(0, 3).map((cat) => (
              <span key={cat} className="mini-pill">
                {cat}
              </span>
            ))}
          </div>
        )}

        <div className="spot-card-footer">
          <div style={{ minWidth: 0, overflow: 'hidden' }}>
            {spot.website || spot.registrationUrl || spot.youtube || spot.instagram ? (
              <PublicLinksBar
                website={spot.website}
                registrationUrl={spot.registrationUrl}
                youtube={spot.youtube}
                instagram={spot.instagram}
                compact
                maxLinks={2}
              />
            ) : (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  minWidth: 0,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                <Users size={13} style={{ flexShrink: 0 }} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {spot.crew}
                </span>
              </span>
            )}
          </div>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
            {onFocusMap && (
              <button
                type="button"
                className="inline-locate-btn"
                title="Fly to on map"
                onClick={(e) => {
                  e.stopPropagation();
                  onFocusMap();
                }}
              >
                <Crosshair size={13} /> Map
              </button>
            )}
            <span>{spot.rsvpCount} going</span>
          </div>
        </div>
      </div>
    </article>
  );
}
