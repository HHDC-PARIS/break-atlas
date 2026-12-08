import { useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  Check,
  Download,
  MapPin,
  Plus,
  Users,
} from 'lucide-react';
import { useAtlas } from '../context/atlasContext';
import { downloadSpotIcs } from '../services/storage';
import type { Continent, Spot } from '../types';

const CONTINENTS: ('All' | Continent)[] = [
  'All',
  'Europe',
  'Asia',
  'North America',
  'South America',
  'Africa',
  'Oceania',
];

export function CalendarView() {
  const {
    spots,
    rsvps,
    toggleRsvp,
    setSelectedSpot,
    openAddSpot,
    pushToast,
  } = useAtlas();

  const [continent, setContinent] = useState<'All' | Continent>('All');
  const [onlyGoing, setOnlyGoing] = useState(false);

  const groupedEvents = useMemo(() => {
    const dated = spots
      .filter((s) => Boolean(s.eventDate))
      .filter((s) => (continent === 'All' ? true : s.continent === continent))
      .filter((s) => (onlyGoing ? rsvps.includes(s.id) : true))
      .sort(
        (a, b) =>
          new Date(a.eventDate!).getTime() - new Date(b.eventDate!).getTime()
      );

    const groups = new Map<string, Spot[]>();
    for (const ev of dated) {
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
  }, [spots, continent, onlyGoing, rsvps]);

  return (
    <main className="page-shell">
      <div className="page-header">
        <div>
          <h1>Jam &amp; Cypher Calendar</h1>
          <p className="page-subtitle">
            Upcoming international championships, qualifiers, and scheduled cyphers.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <select
            id="calendar-continent-filter"
            className="select-control"
            style={{ width: 'auto' }}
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

          <button className="btn btn-primary" onClick={openAddSpot}>
            <Plus size={16} /> Submit Event
          </button>
        </div>
      </div>

      {groupedEvents.length === 0 ? (
        <div className="empty-state">
          <CalendarIcon size={36} />
          <h3>No upcoming events match</h3>
          <p>
            {onlyGoing
              ? 'You have not RSVP’d to any dated jams yet. Explore the full calendar to join one.'
              : 'No scheduled jams found for this region yet. Add one to put your city on the map!'}
          </p>
          {onlyGoing ? (
            <button className="btn" onClick={() => setOnlyGoing(false)}>
              Show all events
            </button>
          ) : (
            <button className="btn btn-primary" onClick={openAddSpot}>
              <Plus size={16} /> Submit Event
            </button>
          )}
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

                  <div>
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
                        {ev.type === 'jam' ? 'Jam / Battle' : 'Cypher'}
                      </span>
                      <span
                        style={{
                          fontSize: '0.78rem',
                          color: 'var(--text-muted)',
                          fontFamily: 'var(--font-mono)',
                        }}
                      >
                        {ev.continent}
                      </span>
                    </div>
                    <h3 style={{ fontSize: '1.1rem', marginBottom: 4 }}>{ev.title}</h3>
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
                        <MapPin size={14} /> {ev.city}, {ev.country}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <Users size={14} /> {ev.crew} · {ev.rsvpCount} going
                      </span>
                    </div>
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
