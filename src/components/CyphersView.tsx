import { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  Crosshair,
  Flame,
  Heart,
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

type CypherFilter = 'all' | 'free' | 'night' | 'weekend' | 'outdoor';

export function CyphersView() {
  const {
    spots,
    favorites,
    rsvps,
    toggleFavorite,
    toggleRsvp,
    setSelectedSpot,
    focusOnSpot,
    setView,
    openAddSpot,
  } = useAtlas();

  const [search, setSearch] = useState('');
  const [continent, setContinent] = useState<'All' | Continent>('All');
  const [cypherFilter, setCypherFilter] = useState<CypherFilter>('all');

  const cyphers = useMemo(() => spots.filter((s) => s.type === 'cypher'), [spots]);

  const uniqueCountries = useMemo(
    () => new Set(cyphers.map((s) => s.country)).size,
    [cyphers]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return cyphers
      .filter((s) => {
        if (continent !== 'All' && s.continent !== continent) return false;
        const sched = s.schedule.toLowerCase();
        const fee = (s.entryFee || '').toLowerCase();
        const tags = s.tags.map((t) => t.toLowerCase());

        if (cypherFilter === 'free' && !fee.includes('free') && !tags.includes('free')) {
          return false;
        }
        if (
          cypherFilter === 'night' &&
          !sched.includes('night') &&
          !sched.includes('20:') &&
          !sched.includes('21:') &&
          !sched.includes('22:') &&
          !sched.includes('evening') &&
          !tags.includes('night-cypher')
        ) {
          return false;
        }
        if (
          cypherFilter === 'weekend' &&
          !sched.includes('sat') &&
          !sched.includes('sun') &&
          !sched.includes('fri') &&
          !sched.includes('weekend')
        ) {
          return false;
        }
        if (
          cypherFilter === 'outdoor' &&
          !tags.includes('outdoor') &&
          !tags.includes('street') &&
          !tags.includes('plaza')
        ) {
          return false;
        }

        if (!q) return true;
        return (
          s.title.toLowerCase().includes(q) ||
          s.city.toLowerCase().includes(q) ||
          s.country.toLowerCase().includes(q) ||
          s.crew.toLowerCase().includes(q) ||
          (s.venue && s.venue.toLowerCase().includes(q)) ||
          (s.instagram && s.instagram.toLowerCase().includes(q)) ||
          tags.some((t) => t.includes(q))
        );
      })
      .sort((a, b) => b.rsvpCount - a.rsvpCount);
  }, [cyphers, search, continent, cypherFilter]);

  const handleFlyToMap = (spot: Spot) => {
    focusOnSpot(spot);
    setView('explore');
  };

  return (
    <main className="page-shell">
      <div className="page-header">
        <div>
          <h1>Open Cyphers</h1>
          <p className="page-subtitle">
            {cyphers.length} recurring open circles across {uniqueCountries} countries —
            pull up, exchange in the circle, and catch live street &amp; plaza sessions.
          </p>
        </div>

        <button
          id="add-cypher-btn"
          className="btn btn-primary"
          onClick={openAddSpot}
        >
          <Plus size={16} /> Submit Cypher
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
            id="cypher-search"
            type="search"
            className="search-input"
            placeholder="Search cypher, city, plaza, crew, schedule, or @instagram..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          id="cypher-continent"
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
            ['all', `All Cyphers (${cyphers.length})`],
            ['free', 'Free Circles'],
            ['weekend', 'Fri–Sun Cyphers'],
            ['night', 'Night Sessions'],
            ['outdoor', 'Outdoor / Plaza'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            className={`chip ${cypherFilter === id ? 'active' : ''}`}
            onClick={() => setCypherFilter(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <Flame size={36} />
          <h3>No open cyphers match your filter</h3>
          <p>Try clearing your filters or submit your city&apos;s recurring open cypher.</p>
          <button
            className="btn"
            onClick={() => {
              setSearch('');
              setContinent('All');
              setCypherFilter('all');
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="cards-grid">
          {filtered.map((spot) => {
            const isFav = favorites.includes(spot.id);
            const isGoing = rsvps.includes(spot.id);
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
                      <span className="type-badge cypher">Open Cypher</span>
                      {spot.entryFee && <span className="tier-badge">{spot.entryFee}</span>}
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
                    <Calendar size={14} />
                    <span>{spot.schedule}</span>
                  </div>

                  <div className="spot-meta-line">
                    <Users size={14} />
                    <span>
                      {spot.crew}
                      {spot.floorType ? ` · ${spot.floorType}` : ''}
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

                    <div
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexShrink: 0 }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        className="inline-locate-btn"
                        title="Show on Google Maps"
                        onClick={() => handleFlyToMap(spot)}
                      >
                        <Crosshair size={12} /> Map
                      </button>
                      <button
                        type="button"
                        className={`btn btn-sm ${isGoing ? 'btn-primary' : ''}`}
                        style={{ padding: '4px 9px', fontSize: '0.74rem' }}
                        onClick={() => toggleRsvp(spot.id)}
                      >
                        {isGoing ? <Check size={12} /> : null}
                        {isGoing ? `Going (${spot.rsvpCount})` : `RSVP (${spot.rsvpCount})`}
                      </button>
                    </div>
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
