import { useMemo, useState, type FormEvent } from 'react';
import { Award, Check, ExternalLink, MapPin, Plus, Search, Users, X } from 'lucide-react';
import { useAtlas } from '../context/atlasContext';
import { DEFAULT_CREW_IMAGE } from '../data/crews';
import type { Continent, Crew } from '../types';
import { EntityLogo, InstagramPill, SafeImage } from './MediaWidgets';

const CONTINENTS: ('All' | Continent)[] = [
  'All',
  'Europe',
  'Asia',
  'North America',
  'South America',
  'Africa',
  'Oceania',
];

type StatusFilter = 'All' | 'Legendary' | 'Elite' | 'Active' | 'Joined';

const PAGE_SIZE = 24;

export function CrewsView() {
  const { crews, joinedCrews, toggleJoinCrew, addCrew } = useAtlas();
  const [search, setSearch] = useState('');
  const [region, setRegion] = useState<'All' | Continent>('All');
  const [countryFilter, setCountryFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [createOpen, setCreateOpen] = useState(false);

  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [continent, setContinent] = useState<Continent>('Europe');
  const [style, setStyle] = useState('All-around');
  const [homeSpot, setHomeSpot] = useState('');
  const [instagram, setInstagram] = useState('');
  const [bio, setBio] = useState('');

  const availableCountries = useMemo(() => {
    const scoped =
      region === 'All' ? crews : crews.filter((c) => c.continent === region);
    return Array.from(new Set(scoped.map((c) => c.country))).sort((a, b) =>
      a.localeCompare(b)
    );
  }, [crews, region]);

  const effectiveCountry = availableCountries.includes(countryFilter)
    ? countryFilter
    : 'All';

  const totalCountries = useMemo(
    () => new Set(crews.map((c) => c.country)).size,
    [crews]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return crews.filter((c) => {
      if (region !== 'All' && c.continent !== region) return false;
      if (effectiveCountry !== 'All' && c.country !== effectiveCountry) return false;
      if (statusFilter === 'Joined' && !joinedCrews.includes(c.id)) return false;
      if (
        statusFilter !== 'All' &&
        statusFilter !== 'Joined' &&
        c.status !== statusFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q) ||
        c.style.toLowerCase().includes(q) ||
        c.instagram.toLowerCase().includes(q) ||
        (c.homeSpot && c.homeSpot.toLowerCase().includes(q)) ||
        (c.titles && c.titles.some((t) => t.toLowerCase().includes(q)))
      );
    });
  }, [crews, search, region, effectiveCountry, statusFilter, joinedCrews]);

  const displayedCrews = useMemo(
    () => filtered.slice(0, visibleCount),
    [filtered, visibleCount]
  );

  const remaining = Math.max(0, filtered.length - displayedCrews.length);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !city.trim() || !country.trim()) return;
    await addCrew({
      name: name.trim(),
      city: city.trim(),
      country: country.trim(),
      continent,
      founded: new Date().getFullYear(),
      membersCount: 1,
      status: 'Community',
      style: style.trim() || 'All-around',
      bio: bio.trim() || 'Community breaking crew registered on Break Atlas.',
      homeSpot: homeSpot.trim() || undefined,
      instagram: instagram.trim() || '@breakatlas',
      image: DEFAULT_CREW_IMAGE,
    });
    setName('');
    setCity('');
    setCountry('');
    setHomeSpot('');
    setInstagram('');
    setBio('');
    setCreateOpen(false);
  };

  return (
    <main className="page-shell">
      <div className="page-header">
        <div>
          <h1>Crews Directory</h1>
          <p className="page-subtitle">
            {crews.length} worldwide crews across {totalCountries} countries ·{' '}
            {joinedCrews.length} joined · verified Instagram handles.
          </p>
        </div>

        <button
          id="open-create-crew-btn"
          className="btn btn-primary"
          onClick={() => setCreateOpen(true)}
        >
          <Plus size={16} /> Create Crew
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
            id="crew-search-input"
            type="search"
            className="search-input"
            placeholder="Search crew name, city, country, @instagram, style, or title..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
          />
        </div>

        <select
          id="crew-region-select"
          className="select-control"
          style={{ width: 'auto', minWidth: 150 }}
          value={region}
          onChange={(e) => {
            setRegion(e.target.value as 'All' | Continent);
            setCountryFilter('All');
            setVisibleCount(PAGE_SIZE);
          }}
        >
          {CONTINENTS.map((c) => (
            <option key={c} value={c}>
              {c === 'All' ? 'All Continents' : c}
            </option>
          ))}
        </select>

        <select
          id="crew-country-select"
          className="select-control"
          style={{ width: 'auto', minWidth: 155 }}
          value={effectiveCountry}
          onChange={(e) => {
            setCountryFilter(e.target.value);
            setVisibleCount(PAGE_SIZE);
          }}
        >
          <option value="All">All Countries ({availableCountries.length})</option>
          {availableCountries.map((ctry) => (
            <option key={ctry} value={ctry}>
              {ctry}
            </option>
          ))}
        </select>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
          marginBottom: 20,
        }}
      >
        <div className="chip-row">
          {(['All', 'Legendary', 'Elite', 'Active', 'Joined'] as StatusFilter[]).map(
            (st) => (
              <button
                key={st}
                className={`chip ${statusFilter === st ? 'active' : ''}`}
                onClick={() => {
                  setStatusFilter(st);
                  setVisibleCount(PAGE_SIZE);
                }}
              >
                {st === 'Joined' ? `My Crews (${joinedCrews.length})` : st}
              </button>
            )
          )}
        </div>

        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.78rem',
            color: 'var(--text-muted)',
          }}
        >
          Showing {displayedCrews.length} of {filtered.length} crews
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <Users size={36} />
          <h3>No crews match your filter</h3>
          <p>Try resetting your search or register your own crew to appear here.</p>
          <button
            className="btn"
            onClick={() => {
              setSearch('');
              setRegion('All');
              setCountryFilter('All');
              setStatusFilter('All');
              setVisibleCount(PAGE_SIZE);
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <div className="cards-grid">
            {displayedCrews.map((crew) => (
              <CrewCard
                key={crew.id}
                crew={crew}
                joined={joinedCrews.includes(crew.id)}
                onToggleJoin={() => toggleJoinCrew(crew.id)}
              />
            ))}
          </div>

          {remaining > 0 && (
            <div className="pagination-bar">
              <button
                id="load-more-crews-btn"
                type="button"
                className="btn btn-primary"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
              >
                Load {Math.min(PAGE_SIZE, remaining)} More Crews ({remaining} left)
              </button>
              <button
                id="show-all-crews-btn"
                type="button"
                className="btn"
                onClick={() => setVisibleCount(filtered.length)}
              >
                Show All {filtered.length}
              </button>
            </div>
          )}
        </>
      )}

      {createOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Create Crew"
          onClick={() => setCreateOpen(false)}
        >
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-plain">
              <h2>Register a New Crew</h2>
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                onClick={() => setCreateOpen(false)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>
            <div className="modal-scroll">
              <form className="form-stack" onSubmit={handleCreate}>
                <div className="field">
                  <label htmlFor="crew-name">Crew Name *</label>
                  <input
                    id="crew-name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Paris Underground Breakers"
                  />
                </div>

                <div className="form-row-2">
                  <div className="field">
                    <label htmlFor="crew-city">City *</label>
                    <input
                      id="crew-city"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Paris"
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="crew-country">Country *</label>
                    <input
                      id="crew-country"
                      required
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      placeholder="France"
                    />
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="field">
                    <label htmlFor="crew-continent">Continent</label>
                    <select
                      id="crew-continent"
                      value={continent}
                      onChange={(e) => setContinent(e.target.value as Continent)}
                    >
                      {CONTINENTS.filter((c) => c !== 'All').map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="crew-style">Primary Style</label>
                    <input
                      id="crew-style"
                      value={style}
                      onChange={(e) => setStyle(e.target.value)}
                      placeholder="Footwork / Power / All-around"
                    />
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="field">
                    <label htmlFor="crew-spot">Home Spot (Optional)</label>
                    <input
                      id="crew-spot"
                      value={homeSpot}
                      onChange={(e) => setHomeSpot(e.target.value)}
                      placeholder="Centquatre-Paris"
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="crew-ig">Instagram Handle *</label>
                    <input
                      id="crew-ig"
                      required
                      value={instagram}
                      onChange={(e) => setInstagram(e.target.value)}
                      placeholder="@yourcrew"
                    />
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="crew-bio">About the Crew</label>
                  <textarea
                    id="crew-bio"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="What drives your crew, when do you train, open to visitors?"
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => setCreateOpen(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Create Crew
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function CrewCard({
  crew,
  joined,
  onToggleJoin,
}: {
  crew: Crew;
  joined: boolean;
  onToggleJoin: () => void;
}) {
  return (
    <article className="crew-card">
      <div className="crew-card-banner">
        <SafeImage src={crew.image} alt={crew.name} monogram={crew.logoMonogram} />
        <div className="spot-card-scrim" aria-hidden="true" />
        <span className="crew-status-pill">{crew.status}</span>
        <div className="spot-card-logo-anchor">
          <EntityLogo
            logoUrl={crew.logoUrl}
            monogram={crew.logoMonogram}
            name={crew.name}
            size="md"
          />
        </div>
      </div>

      <div className="crew-card-body">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <h2 style={{ fontSize: '1.1rem' }}>{crew.name}</h2>
          {crew.website && (
            <a
              href={crew.website}
              target="_blank"
              rel="noreferrer"
              title={`Visit ${crew.name} website`}
              style={{ color: 'var(--text-muted)' }}
            >
              <ExternalLink size={14} />
            </a>
          )}
        </div>

        <div className="spot-meta-line">
          <MapPin size={14} />
          <span>
            {crew.city}, {crew.country}
            {crew.founded ? ` · Est. ${crew.founded}` : ''}
          </span>
        </div>
        <div className="spot-meta-line">
          <Users size={14} />
          <span>
            {crew.membersCount + (joined ? 1 : 0)} members · {crew.style}
          </span>
        </div>

        <p>{crew.bio}</p>

        {crew.titles && crew.titles.length > 0 && (
          <div className="mini-pill-row" style={{ marginTop: 4 }}>
            {crew.titles.slice(0, 2).map((t) => (
              <span key={t} className="title-chip">
                <Award size={11} /> {t}
              </span>
            ))}
          </div>
        )}

        <div className="crew-card-footer">
          <div style={{ minWidth: 0, overflow: 'hidden' }}>
            {crew.instagram ? (
              <InstagramPill handle={crew.instagram} compact />
            ) : (
              <span
                style={{
                  fontSize: '0.76rem',
                  color: 'var(--text-muted)',
                }}
              >
                {crew.homeSpot || crew.continent}
              </span>
            )}
          </div>
          <button
            className={`btn btn-sm ${joined ? 'btn-primary' : ''}`}
            onClick={onToggleJoin}
          >
            {joined ? <Check size={14} /> : null}
            {joined ? 'Member' : 'Join Crew'}
          </button>
        </div>
      </div>
    </article>
  );
}
