import { useMemo, useState } from 'react';
import {
  Clock,
  Crosshair,
  Dumbbell,
  Heart,
  Layers,
  MapPin,
  Plus,
  Search,
  Star,
  Users,
} from 'lucide-react';
import { useAtlas } from '../context/atlasContext';
import { getAverageRating } from '../services/storage';
import type { Continent, Spot } from '../types';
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

type SpotAttributeFilter = 'all' | 'free' | 'indoor' | 'outdoor' | 'linoleum';

export function TrainingSpotsView() {
  const {
    spots,
    favorites,
    toggleFavorite,
    setSelectedSpot,
    focusOnSpot,
    setView,
    openAddSpot,
  } = useAtlas();

  const [search, setSearch] = useState('');
  const [continent, setContinent] = useState<'All' | Continent>('All');
  const [attrFilter, setAttrFilter] = useState<SpotAttributeFilter>('all');

  const trainingSpots = useMemo(
    () => spots.filter((s) => s.type === 'spot'),
    [spots]
  );

  const uniqueCountries = useMemo(
    () => new Set(trainingSpots.map((s) => s.country)).size,
    [trainingSpots]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return trainingSpots
      .filter((s) => {
        if (continent !== 'All' && s.continent !== continent) return false;
        const floor = (s.floorType || '').toLowerCase();
        const fee = (s.entryFee || '').toLowerCase();
        const tags = s.tags.map((t) => t.toLowerCase());

        if (attrFilter === 'free' && !fee.includes('free') && !tags.includes('free')) {
          return false;
        }
        if (
          attrFilter === 'indoor' &&
          !tags.includes('indoor') &&
          !tags.includes('studio') &&
          !floor.includes('studio')
        ) {
          return false;
        }
        if (
          attrFilter === 'outdoor' &&
          !tags.includes('outdoor') &&
          !tags.includes('covered')
        ) {
          return false;
        }
        if (
          attrFilter === 'linoleum' &&
          !floor.includes('linoleum') &&
          !floor.includes('marley') &&
          !floor.includes('hardwood') &&
          !floor.includes('sprung')
        ) {
          return false;
        }

        if (!q) return true;
        return (
          s.title.toLowerCase().includes(q) ||
          s.city.toLowerCase().includes(q) ||
          s.country.toLowerCase().includes(q) ||
          (s.venue && s.venue.toLowerCase().includes(q)) ||
          s.crew.toLowerCase().includes(q) ||
          floor.includes(q) ||
          (s.instagram && s.instagram.toLowerCase().includes(q)) ||
          tags.some((t) => t.includes(q))
        );
      })
      .sort((a, b) => a.city.localeCompare(b.city));
  }, [trainingSpots, search, continent, attrFilter]);

  const handleFlyToMap = (spot: Spot) => {
    focusOnSpot(spot);
    setView('explore');
  };

  return (
    <main className="page-shell">
      <div className="page-header">
        <div>
          <h1>Training Spots</h1>
          <p className="page-subtitle">
            {trainingSpots.length} curated practice floors across {uniqueCountries}{' '}
            countries — smooth marble, covered plazas, cultural centers &amp; open studios.
          </p>
        </div>

        <button
          id="add-training-spot-btn"
          className="btn btn-primary"
          onClick={openAddSpot}
        >
          <Plus size={16} /> Add Training Spot
        </button>
      </div>

      <div
        style={{
          display: 'flex',
          gap: 10,
          marginBottom: 14,
          flexWrap: 'wrap',
          alignItems: 'center',
        }}
      >
        <div className="search-box" style={{ flex: '1 1 260px' }}>
          <Search size={16} />
          <input
            id="training-spot-search"
            type="search"
            className="search-input"
            placeholder="Search spot, city, floor surface, crew, or @instagram..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          id="training-spot-continent"
          className="select-control"
          style={{ width: 'auto', minWidth: 160 }}
          value={continent}
          onChange={(e) => setContinent(e.target.value as 'All' | Continent)}
        >
          {CONTINENTS.map((c) => (
            <option key={c} value={c}>
              {c === 'All' ? 'All Continents' : c}
            </option>
          ))}
        </select>
      </div>

      <div className="chip-row" style={{ marginBottom: 22 }}>
        {(
          [
            ['all', `All Spots (${trainingSpots.length})`],
            ['free', 'Free Access'],
            ['indoor', 'Indoor / Studio'],
            ['outdoor', 'Covered / Outdoor'],
            ['linoleum', 'Linoleum / Wood'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            className={`chip ${attrFilter === id ? 'active' : ''}`}
            onClick={() => setAttrFilter(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <Dumbbell size={36} />
          <h3>No training spots match your filter</h3>
          <p>
            Try clearing your search or submit a local practice spot to help traveling breakers.
          </p>
          <button
            className="btn"
            onClick={() => {
              setSearch('');
              setContinent('All');
              setAttrFilter('all');
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="cards-grid">
          {filtered.map((spot) => {
            const isFav = favorites.includes(spot.id);
            const avgRating = getAverageRating(spot.reviews);

            return (
              <article
                key={spot.id}
                className="spot-card"
                onClick={() => setSelectedSpot(spot)}
              >
                <div className="spot-card-media">
                  <SafeImage
                    src={spot.image}
                    alt={spot.title}
                    monogram={spot.logoMonogram}
                  />
                  <div className="spot-card-scrim" aria-hidden="true" />

                  <div className="spot-card-overlay-top">
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <span className="type-badge spot">Training Spot</span>
                      {spot.entryFee && (
                        <span className="tier-badge">{spot.entryFee}</span>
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
                        toggleFavorite(spot.id);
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
                      {spot.venue ? ` · ${spot.venue}` : ''}
                    </span>
                  </div>

                  <div className="spot-meta-line">
                    <Clock size={14} />
                    <span>{spot.schedule}</span>
                  </div>

                  {spot.floorType && (
                    <div className="spot-meta-line">
                      <Layers size={14} />
                      <span>{spot.floorType}</span>
                    </div>
                  )}

                  <div className="spot-meta-line">
                    <Users size={14} />
                    <span>
                      {spot.crew}
                      {spot.transit ? ` · ${spot.transit}` : ''}
                    </span>
                  </div>

                  <div className="spot-card-footer">
                    <div style={{ minWidth: 0, overflow: 'hidden' }}>
                      <PublicLinksBar
                        website={spot.website}
                        youtube={spot.youtube}
                        instagram={spot.instagram}
                        compact
                        maxLinks={2}
                      />
                    </div>

                    <button
                      type="button"
                      className="inline-locate-btn"
                      title="Show on Explore Map"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleFlyToMap(spot);
                      }}
                    >
                      <Crosshair size={13} /> Map
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
