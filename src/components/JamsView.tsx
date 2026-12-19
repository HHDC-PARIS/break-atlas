import { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  Crosshair,
  Heart,
  MapPin,
  Music,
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

type JamTierFilter = 'all' | 'World Championship' | 'International Major' | 'Regional Jam' | 'free';

export function JamsView() {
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
  const [tierFilter, setTierFilter] = useState<JamTierFilter>('all');

  const jams = useMemo(() => spots.filter((s) => s.type === 'jam'), [spots]);

  const uniqueCountries = useMemo(
    () => new Set(jams.map((s) => s.country)).size,
    [jams]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return jams
      .filter((s) => {
        if (continent !== 'All' && s.continent !== continent) return false;
        if (tierFilter === 'free') {
          const fee = (s.entryFee || '').toLowerCase();
          const hasFreeTag = s.tags.some((t) => t.toLowerCase() === 'free');
          if (!fee.includes('free') && !hasFreeTag) return false;
        } else if (tierFilter !== 'all' && s.tier !== tierFilter) {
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
          (s.categories && s.categories.some((c) => c.toLowerCase().includes(q))) ||
          s.tags.some((t) => t.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        const da = a.eventDate ? new Date(a.eventDate).getTime() : Number.MAX_SAFE_INTEGER;
        const db = b.eventDate ? new Date(b.eventDate).getTime() : Number.MAX_SAFE_INTEGER;
        return da - db;
      });
  }, [jams, search, continent, tierFilter]);

  const handleFlyToMap = (spot: Spot) => {
    focusOnSpot(spot);
    setView('explore');
  };

  return (
    <main className="page-shell">
      <div className="page-header">
        <div>
          <h1>Global Jams</h1>
          <p className="page-subtitle">
            {jams.length} verified breaking jams, festivals &amp; championships across{' '}
            {uniqueCountries} countries — browse lineups, brackets, and RSVP.
          </p>
        </div>

        <button
          id="add-jam-btn"
          className="btn btn-primary"
          onClick={openAddSpot}
        >
          <Plus size={16} /> Submit Jam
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
            id="jam-search"
            type="search"
            className="search-input"
            placeholder="Search jam, festival, city, crew, format, or @instagram..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          id="jam-continent"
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
            ['all', `All Jams (${jams.length})`],
            ['World Championship', 'World Finals'],
            ['International Major', 'International Festivals'],
            ['Regional Jam', 'Regional & Community Jams'],
            ['free', 'Free Entry'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            className={`chip ${tierFilter === id ? 'active' : ''}`}
            onClick={() => setTierFilter(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <Music size={36} />
          <h3>No jams match your filter</h3>
          <p>Try resetting your filters or submit an upcoming breaking jam.</p>
          <button
            className="btn"
            onClick={() => {
              setSearch('');
              setContinent('All');
              setTierFilter('all');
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
                      <span className="type-badge jam">Jam / Battle</span>
                      {spot.tier && <span className="tier-badge">{spot.tier}</span>}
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
                      {spot.entryFee ? ` · ${spot.entryFee}` : ''}
                    </span>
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
                      <PublicLinksBar
                        website={spot.website}
                        registrationUrl={spot.registrationUrl}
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
