import { useMemo, useState } from 'react';
import {
  Calendar,
  Crosshair,
  Globe,
  Heart,
  Map as MapIcon,
  MapPin,
  Search,
  SplitSquareVertical,
  Star,
  Users,
  X,
} from 'lucide-react';
import { useAtlas } from '../context/atlasContext';
import { getAverageRating } from '../services/storage';
import type { Continent, SortMode, Spot, SpotType } from '../types';
import { MapCanvas } from './MapCanvas';
import { EntityLogo, SafeImage } from './MediaWidgets';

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
  spot: 'Training Spot',
  jam: 'Battle / Jam',
  cypher: 'Open Cypher',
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

  const [queryText, setQueryText] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | SpotType>('all');
  const [continentFilter, setContinentFilter] = useState<'All' | Continent>('All');
  const [sortMode, setSortMode] = useState<SortMode>('region');
  const [hoveredSpotId, setHoveredSpotId] = useState<string | null>(null);
  const [mobileLayout, setMobileLayout] = useState<'split' | 'map'>('split');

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

  const effectiveMobileLayout = isPickingLocation ? 'map' : mobileLayout;

  return (
    <main className="explore-layout" data-mobile-layout={effectiveMobileLayout}>
      <aside className="explore-sidebar" aria-label="Spot directory">
        <div className="explore-controls">
          <div className="explore-headline-row">
            <h1>Explore Atlas</h1>
            <span className="spot-counter">
              {filteredSpots.length} / {spots.length} listings
            </span>
          </div>

          <div className="search-box">
            <Search size={16} />
            <input
              id="explore-search-input"
              type="search"
              className="search-input"
              placeholder="Search battle, spot, city, or crew..."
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
                <X size={14} />
              </button>
            )}
          </div>

          <div className="chip-row" role="group" aria-label="Filter by spot type">
            <button
              id="filter-all"
              className={`chip ${typeFilter === 'all' ? 'active' : ''}`}
              onClick={() => setTypeFilter('all')}
            >
              All ({counts.all})
            </button>
            <button
              id="filter-jam"
              className={`chip ${typeFilter === 'jam' ? 'active' : ''}`}
              onClick={() => setTypeFilter('jam')}
            >
              <span className="chip-dot" style={{ background: 'var(--type-jam)' }} />
              Battles ({counts.jam})
            </button>
            <button
              id="filter-spot"
              className={`chip ${typeFilter === 'spot' ? 'active' : ''}`}
              onClick={() => setTypeFilter('spot')}
            >
              <span className="chip-dot" style={{ background: 'var(--type-spot)' }} />
              Spots ({counts.spot})
            </button>
            <button
              id="filter-cypher"
              className={`chip ${typeFilter === 'cypher' ? 'active' : ''}`}
              onClick={() => setTypeFilter('cypher')}
            >
              <span className="chip-dot" style={{ background: 'var(--type-cypher)' }} />
              Cyphers ({counts.cypher})
            </button>
          </div>

          <div className="filter-select-row">
            <select
              id="continent-select"
              className="select-control"
              aria-label="Filter by continent"
              value={continentFilter}
              onChange={(e) => setContinentFilter(e.target.value as 'All' | Continent)}
            >
              {CONTINENTS.map((c) => (
                <option key={c} value={c}>
                  {c === 'All' ? 'All Continents' : c}
                </option>
              ))}
            </select>

            <select
              id="sort-select"
              className="select-control"
              aria-label="Sort spots"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
            >
              <option value="region">Group: Region</option>
              <option value="upcoming">Sort: Next Event</option>
              <option value="rating">Sort: Top Rated</option>
              <option value="name">Sort: Name A–Z</option>
            </select>
          </div>
        </div>

        <div className="explore-feed">
          {filteredSpots.length === 0 ? (
            <div className="empty-state">
              <Globe size={34} />
              <h3>No listings match your filter</h3>
              <p>
                Try clearing your search query or switching to another continent or
                category.
              </p>
              <button
                className="btn"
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
            <GroupedSpotFeed
              spots={filteredSpots}
              favorites={favorites}
              onSelect={(spot) => {
                setSelectedSpot(spot);
                focusOnSpot(spot);
              }}
              onFocusMap={focusOnSpot}
              onToggleFavorite={toggleFavorite}
              onHover={setHoveredSpotId}
            />
          ) : (
            filteredSpots.map((spot) => (
              <SpotFeedCard
                key={spot.id}
                spot={spot}
                isFav={favorites.includes(spot.id)}
                onSelect={() => {
                  setSelectedSpot(spot);
                  focusOnSpot(spot);
                }}
                onFocusMap={() => focusOnSpot(spot)}
                onToggleFavorite={() => toggleFavorite(spot.id)}
                onHover={setHoveredSpotId}
              />
            ))
          )}
        </div>
      </aside>

      <MapCanvas
        spots={filteredSpots}
        activeSpotId={hoveredSpotId || selectedSpot?.id || null}
      />

      {!isPickingLocation && (
        <button
          id="mobile-pane-toggle"
          className="mobile-view-toggle"
          onClick={() => setMobileLayout((m) => (m === 'split' ? 'map' : 'split'))}
        >
          {mobileLayout === 'split' ? (
            <>
              <MapIcon size={16} /> Full Map
            </>
          ) : (
            <>
              <SplitSquareVertical size={16} /> Map + List
            </>
          )}
        </button>
      )}
    </main>
  );
}

function GroupedSpotFeed({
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
      {Array.from(byContinent.entries()).map(([continent, regionSpots]) => {
        const byCountry = new Map<string, Spot[]>();
        for (const s of regionSpots) {
          const list = byCountry.get(s.country) || [];
          list.push(s);
          byCountry.set(s.country, list);
        }

        return (
          <div key={continent}>
            <div className="region-heading">
              <span className="region-title">{continent}</span>
              <span className="region-count">{regionSpots.length}</span>
            </div>

            {Array.from(byCountry.entries()).map(([country, countrySpots]) => (
              <div key={`${continent}-${country}`}>
                <div className="country-heading">
                  <Globe size={13} />
                  <span>{country}</span>
                </div>
                {countrySpots.map((spot) => (
                  <SpotFeedCard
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
          </div>
        );
      })}
    </>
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
