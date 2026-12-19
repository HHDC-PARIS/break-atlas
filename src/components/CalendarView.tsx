import { useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  Check,
  Download,
  MapPin,
  Plus,
  Search,
  Trophy,
  Users,
} from 'lucide-react';
import { useAtlas } from '../context/atlasContext';
import { downloadSpotIcs } from '../services/storage';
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

type TierFilter = 'all' | 'World Championship' | 'International Major' | 'Regional Jam';

export function CalendarView() {
  const {
    spots,
    rsvps,
    toggleRsvp,
    setSelectedSpot,
    openAddSpot,
    pushToast,
  } = useAtlas();

  const [search, setSearch] = useState('');
  const [continent, setContinent] = useState<'All' | Continent>('All');
  const [tierFilter, setTierFilter] = useState<TierFilter>('all');
  const [onlyGoing, setOnlyGoing] = useState(false);
  const [nowMs] = useState(() => Date.now());

  const allDatedEvents = useMemo(
    () =>
      spots
        .filter((s) => Boolean(s.eventDate))
        .sort(
          (a, b) =>
            new Date(a.eventDate!).getTime() - new Date(b.eventDate!).getTime()
        ),
    [spots]
  );

  const spotlightEvent = useMemo(() => {
    return (
      allDatedEvents.find((ev) => new Date(ev.eventDate!).getTime() >= nowMs) ||
      allDatedEvents[0] ||
      null
    );
  }, [allDatedEvents, nowMs]);

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allDatedEvents
      .filter((s) => (continent === 'All' ? true : s.continent === continent))
      .filter((s) => (tierFilter === 'all' ? true : s.tier === tierFilter))
      .filter((s) => (onlyGoing ? rsvps.includes(s.id) : true))
      .filter((s) => {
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
  }, [allDatedEvents, search, continent, tierFilter, onlyGoing, rsvps]);

  const groupedEvents = useMemo(() => {
    const groups = new Map<string, Spot[]>();
    for (const ev of filteredEvents) {
      const dt = new Date(ev.eventDate!);
      const key = dt.toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      });
      const arr = groups.get(key) || [];
      arr.push(ev);
      groups.set(key, arr);
    }
    return Array.from(groups.entries());
  }, [filteredEvents]);

  return (
    <main className="page-shell">
      <div className="page-header">
        <div>
          <h1>Battles &amp; Jam Calendar</h1>
          <p className="page-subtitle">
            {allDatedEvents.length} verified 2026–2027 World Championships, International
            Majors &amp; Regional Battles sourced from and8.dance, WDSF, Red Bull, Undisputed
            Masters &amp; Breaking-Calendar.
          </p>
        </div>

        <button className="btn btn-primary" onClick={openAddSpot}>
          <Plus size={16} /> Submit Battle
        </button>
      </div>

      {spotlightEvent && (
        <section
          className="spotlight-banner"
          onClick={() => setSelectedSpot(spotlightEvent)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter') setSelectedSpot(spotlightEvent);
          }}
        >
          <div className="spotlight-media">
            <SafeImage
              src={spotlightEvent.image}
              alt={spotlightEvent.title}
              monogram={spotlightEvent.logoMonogram}
            />
            <div className="spot-card-scrim" aria-hidden="true" />
            <div className="spot-card-logo-anchor">
              <EntityLogo
                logoUrl={spotlightEvent.logoUrl}
                monogram={spotlightEvent.logoMonogram}
                name={spotlightEvent.title}
                size="lg"
              />
            </div>
          </div>

          <div className="spotlight-body">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span className="type-badge jam">Next Up</span>
              {spotlightEvent.tier && (
                <span className="tier-badge-inline">
                  <Trophy size={12} /> {spotlightEvent.tier}
                </span>
              )}
              <span className="countdown-chip">
                {formatCountdown(spotlightEvent.eventDate!, nowMs)}
              </span>
            </div>

            <h2 style={{ fontSize: '1.5rem', marginTop: 6 }}>{spotlightEvent.title}</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              {spotlightEvent.description}
            </p>

            <div
              style={{
                display: 'flex',
                gap: 16,
                flexWrap: 'wrap',
                fontSize: '0.84rem',
                color: 'var(--text-secondary)',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <MapPin size={14} style={{ color: 'var(--accent)' }} />
                {spotlightEvent.venue ? `${spotlightEvent.venue}, ` : ''}
                {spotlightEvent.city}, {spotlightEvent.country}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <CalendarIcon size={14} /> {spotlightEvent.schedule}
              </span>
            </div>

            {spotlightEvent.categories && spotlightEvent.categories.length > 0 && (
              <div className="mini-pill-row">
                {spotlightEvent.categories.map((cat) => (
                  <span key={cat} className="mini-pill">
                    {cat}
                  </span>
                ))}
              </div>
            )}

            <div
              style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                className={`btn btn-sm ${rsvps.includes(spotlightEvent.id) ? 'btn-primary' : ''}`}
                onClick={() => toggleRsvp(spotlightEvent.id)}
              >
                {rsvps.includes(spotlightEvent.id) ? <Check size={14} /> : null}
                {rsvps.includes(spotlightEvent.id)
                  ? `Going (${spotlightEvent.rsvpCount})`
                  : `RSVP (${spotlightEvent.rsvpCount})`}
              </button>
              <button
                className="btn btn-sm"
                onClick={() => {
                  downloadSpotIcs(spotlightEvent);
                  pushToast(`Downloaded .ics invite for ${spotlightEvent.title}`, 'success');
                }}
              >
                <Download size={14} /> Add to Calendar (.ics)
              </button>
              <PublicLinksBar
                website={spotlightEvent.website}
                registrationUrl={spotlightEvent.registrationUrl}
                youtube={spotlightEvent.youtube}
                instagram={spotlightEvent.instagram}
                compact={false}
              />
            </div>
          </div>
        </section>
      )}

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
            id="calendar-search"
            type="search"
            className="search-input"
            placeholder="Search battle, city, country, venue, WDSF, and8, Red Bull..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          id="calendar-continent-filter"
          className="select-control"
          style={{ width: 'auto', minWidth: 155 }}
          value={continent}
          onChange={(e) => setContinent(e.target.value as 'All' | Continent)}
        >
          {CONTINENTS.map((c) => (
            <option key={c} value={c}>
              {c === 'All' ? 'All Regions' : c}
            </option>
          ))}
        </select>

        <button
          id="calendar-going-toggle"
          className={`chip ${onlyGoing ? 'active' : ''}`}
          onClick={() => setOnlyGoing((v) => !v)}
        >
          My RSVPs ({rsvps.length})
        </button>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
          alignItems: 'center',
          marginBottom: 22,
        }}
      >
        <div className="chip-row">
          {(
            [
              ['all', `All Battles (${allDatedEvents.length})`],
              ['World Championship', 'World Finals'],
              ['International Major', 'International Majors'],
              ['Regional Jam', 'Regional & Qualifiers'],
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

        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.78rem',
            color: 'var(--text-muted)',
          }}
        >
          Showing {filteredEvents.length} battles
        </span>
      </div>

      {groupedEvents.length === 0 ? (
        <div className="empty-state">
          <CalendarIcon size={36} />
          <h3>No upcoming battles match</h3>
          <p>Try resetting your search, tier, or region filter, or submit a battle.</p>
          <button
            className="btn"
            onClick={() => {
              setSearch('');
              setContinent('All');
              setTierFilter('all');
              setOnlyGoing(false);
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        groupedEvents.map(([monthLabel, events]) => (
          <section key={monthLabel} className="calendar-month-group">
            <h2 className="calendar-month-label">{monthLabel}</h2>
            {events.map((ev) => {
              const dt = new Date(ev.eventDate!);
              const isGoing = rsvps.includes(ev.id);

              return (
                <article
                  key={ev.id}
                  className="calendar-row"
                  style={{ cursor: 'pointer' }}
                  onClick={() => setSelectedSpot(ev)}
                >
                  <div className="date-tile">
                    <span className="date-tile-month">
                      {dt.toLocaleDateString('en-US', { month: 'short' })}
                    </span>
                    <span className="date-tile-day">{dt.getUTCDate()}</span>
                    <span className="date-tile-year">{dt.getUTCFullYear()}</span>
                  </div>

                  <div className="calendar-row-media">
                    <SafeImage
                      src={ev.image}
                      alt={ev.title}
                      monogram={ev.logoMonogram}
                    />
                    <span className="calendar-row-logo-badge">
                      <EntityLogo
                        logoUrl={ev.logoUrl}
                        monogram={ev.logoMonogram}
                        name={ev.title}
                        size="sm"
                      />
                    </span>
                  </div>

                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        marginBottom: 4,
                        flexWrap: 'wrap',
                      }}
                    >
                      <span className={`type-badge ${ev.type}`}>
                        {ev.type === 'jam' ? 'Battle / Jam' : 'Cypher'}
                      </span>
                      {ev.tier && (
                        <span
                          style={{
                            fontSize: '0.74rem',
                            color: 'var(--text-secondary)',
                            fontWeight: 600,
                          }}
                        >
                          {ev.tier}
                        </span>
                      )}
                    </div>
                    <h3 style={{ fontSize: '1.08rem', marginBottom: 4 }}>{ev.title}</h3>
                    <div
                      style={{
                        display: 'flex',
                        gap: 14,
                        flexWrap: 'wrap',
                        fontSize: '0.84rem',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <MapPin size={14} />
                        {ev.venue ? `${ev.venue} · ` : ''}
                        {ev.city}, {ev.country}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <Users size={14} /> {ev.crew} · {ev.rsvpCount} going
                      </span>
                    </div>
                    <div style={{ marginTop: 8 }}>
                      <PublicLinksBar
                        website={ev.website}
                        registrationUrl={ev.registrationUrl}
                        youtube={ev.youtube}
                        instagram={ev.instagram}
                        compact
                      />
                    </div>
                    {ev.categories && ev.categories.length > 0 && (
                      <div className="mini-pill-row" style={{ marginTop: 8 }}>
                        {ev.categories.slice(0, 4).map((cat) => (
                          <span key={cat} className="mini-pill">
                            {cat}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div
                    className="calendar-row-actions"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      className={`btn btn-sm ${isGoing ? 'btn-primary' : ''}`}
                      onClick={() => toggleRsvp(ev.id)}
                    >
                      {isGoing ? <Check size={14} /> : null}
                      {isGoing ? 'Going' : 'RSVP'}
                    </button>
                    <button
                      className="btn btn-sm"
                      title="Download .ics calendar invite"
                      onClick={() => {
                        downloadSpotIcs(ev);
                        pushToast(`Downloaded calendar invite for ${ev.title}`, 'success');
                      }}
                    >
                      <Download size={14} /> .ics
                    </button>
                  </div>
                </article>
              );
            })}
          </section>
        ))
      )}
    </main>
  );
}

function formatCountdown(isoDate: string, nowMs: number): string {
  const diffMs = new Date(isoDate).getTime() - nowMs;
  const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  if (days < 0) return 'Completed';
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  return `In ${days} days`;
}
