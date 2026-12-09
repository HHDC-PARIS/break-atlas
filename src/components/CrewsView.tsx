import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Award, Check, MapPin, Plus, Search, Users, X } from 'lucide-react';
import { useAtlas } from '../context/atlasContext';
import { DEFAULT_CREW_IMAGE } from '../data/crews';
import type { Continent, Crew } from '../types';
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

type StatusFilter = 'All' | 'Legendary' | 'Elite' | 'Active' | 'Joined';

const PAGE_SIZE = 24;

export function CrewsView() {
  const { crews, joinedCrews, toggleJoinCrew, addCrew } = useAtlas();
  const [search, setSearch] = useState('');
  const [region, setRegion] = useState<'All' | Continent>('All');
  const [countryFilter, setCountryFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [selectedCrew, setSelectedCrew] = useState<Crew | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [continent, setContinent] = useState<Continent>('Europe');
  const [style, setStyle] = useState('All-around');
  const [homeSpot, setHomeSpot] = useState('');
  const [instagram, setInstagram] = useState('');
  const [website, setWebsite] = useState('');
  const [youtube, setYoutube] = useState('');
  const [bio, setBio] = useState('');

  useEffect(() => {
    if (!selectedCrew) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedCrew(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedCrew]);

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
        (c.notableMembers &&
          c.notableMembers.some((m) => m.toLowerCase().includes(q))) ||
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
      website: website.trim() || undefined,
      youtube: youtube.trim() || undefined,
      image: DEFAULT_CREW_IMAGE,
    });
    setName('');
    setCity('');
    setCountry('');
    setHomeSpot('');
    setInstagram('');
    setWebsite('');
    setYoutube('');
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
            {joinedCrews.length} joined · verified websites, YouTube, archives &amp; Instagram.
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
            placeholder="Search crew, breaker (e.g. Shigekix, Ami, Lilou), city, country, or title..."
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
                onSelect={() => setSelectedCrew(crew)}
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

      {/* Crew Detail Modal */}
      {selectedCrew && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={selectedCrew.name}
          onClick={() => setSelectedCrew(null)}
        >
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <button
              id="close-crew-modal"
              type="button"
              className="modal-close-btn"
              aria-label="Close crew details"
              onClick={() => setSelectedCrew(null)}
            >
              <X size={18} />
            </button>

            <div className="modal-hero-wrap">
              <SafeImage
                src={selectedCrew.image}
                alt={selectedCrew.name}
                className="modal-hero-img"
                monogram={selectedCrew.logoMonogram}
              />
              <div className="spot-card-scrim" aria-hidden="true" />
              <div className="spot-card-logo-anchor" style={{ left: 22, bottom: 14 }}>
                <EntityLogo
                  logoUrl={selectedCrew.logoUrl}
                  monogram={selectedCrew.logoMonogram}
                  name={selectedCrew.name}
                  size="lg"
                />
              </div>
            </div>

            <div className="modal-scroll">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  marginBottom: 8,
                  flexWrap: 'wrap',
                }}
              >
                <span className="tier-badge-inline">{selectedCrew.status} Crew</span>
                <button
                  type="button"
                  className={`btn btn-sm ${
                    joinedCrews.includes(selectedCrew.id) ? 'btn-primary' : ''
                  }`}
                  onClick={() => toggleJoinCrew(selectedCrew.id)}
                >
                  {joinedCrews.includes(selectedCrew.id) ? <Check size={14} /> : null}
                  {joinedCrews.includes(selectedCrew.id) ? 'Crew Member' : 'Join Crew'}
                </button>
              </div>

              <h2 style={{ fontSize: '1.5rem', marginBottom: 6 }}>{selectedCrew.name}</h2>
              <div className="spot-meta-line" style={{ fontSize: '0.9rem', marginBottom: 14 }}>
                <MapPin size={15} style={{ color: 'var(--accent)' }} />
                <span>
                  {selectedCrew.city}, {selectedCrew.country} ({selectedCrew.continent})
                  {selectedCrew.founded ? ` · Founded ${selectedCrew.founded}` : ''}
                </span>
              </div>

              <div style={{ marginBottom: 16 }}>
                <div className="info-cell-label" style={{ marginBottom: 6 }}>
                  Verified Public Resources &amp; Profiles
                </div>
                <PublicLinksBar
                  website={selectedCrew.website}
                  youtube={selectedCrew.youtube}
                  wikiUrl={selectedCrew.wikiUrl}
                  instagram={selectedCrew.instagram}
                  compact={false}
                />
              </div>

              <p
                style={{
                  color: 'var(--text-secondary)',
                  fontSize: '0.93rem',
                  lineHeight: 1.6,
                  marginBottom: 16,
                }}
              >
                {selectedCrew.bio}
              </p>

              <div className="info-grid">
                <div className="info-cell">
                  <div className="info-cell-label">Signature Style</div>
                  <div className="info-cell-value">{selectedCrew.style}</div>
                </div>
                <div className="info-cell">
                  <div className="info-cell-label">Active Roster Size</div>
                  <div className="info-cell-value">
                    {selectedCrew.membersCount +
                      (joinedCrews.includes(selectedCrew.id) ? 1 : 0)}{' '}
                    breakers
                  </div>
                </div>
                {selectedCrew.homeSpot && (
                  <div className="info-cell" style={{ gridColumn: '1 / -1' }}>
                    <div className="info-cell-label">Home Training Spot / Base</div>
                    <div className="info-cell-value">{selectedCrew.homeSpot}</div>
                  </div>
                )}
              </div>

              {selectedCrew.notableMembers && selectedCrew.notableMembers.length > 0 && (
                <div style={{ marginBottom: 16 }}>
                  <div className="info-cell-label" style={{ marginBottom: 6 }}>
                    Notable B-Boys &amp; B-Girls
                  </div>
                  <div className="mini-pill-row">
                    {selectedCrew.notableMembers.map((member) => (
                      <span key={member} className="mini-pill">
                        {member}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {selectedCrew.titles && selectedCrew.titles.length > 0 && (
                <div>
                  <div className="info-cell-label" style={{ marginBottom: 6 }}>
                    Major Titles &amp; Honors
                  </div>
                  <div className="mini-pill-row">
                    {selectedCrew.titles.map((t) => (
                      <span key={t} className="title-chip">
                        <Award size={12} /> {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create Crew Modal */}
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

                <div className="form-row-2">
                  <div className="field">
                    <label htmlFor="crew-web">Official Website (Optional)</label>
                    <input
                      id="crew-web"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      placeholder="https://yourcrew.com"
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="crew-yt">YouTube Channel (Optional)</label>
                    <input
                      id="crew-yt"
                      value={youtube}
                      onChange={(e) => setYoutube(e.target.value)}
                      placeholder="https://youtube.com/@yourcrew"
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
  onSelect,
  onToggleJoin,
}: {
  crew: Crew;
  joined: boolean;
  onSelect: () => void;
  onToggleJoin: () => void;
}) {
  return (
    <article
      className="crew-card"
      style={{ cursor: 'pointer' }}
      onClick={onSelect}
    >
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

        {crew.notableMembers && crew.notableMembers.length > 0 && (
          <div className="mini-pill-row">
            {crew.notableMembers.slice(0, 4).map((m) => (
              <span key={m} className="mini-pill">
                {m}
              </span>
            ))}
          </div>
        )}

        {crew.titles && crew.titles.length > 0 && (
          <div className="mini-pill-row" style={{ marginTop: 2 }}>
            {crew.titles.slice(0, 2).map((t) => (
              <span key={t} className="title-chip">
                <Award size={11} /> {t}
              </span>
            ))}
          </div>
        )}

        <div className="crew-card-footer">
          <div style={{ minWidth: 0, overflow: 'hidden' }}>
            <PublicLinksBar
              website={crew.website}
              youtube={crew.youtube}
              wikiUrl={crew.wikiUrl}
              instagram={crew.instagram}
              compact
              maxLinks={2}
            />
          </div>
          <button
            className={`btn btn-sm ${joined ? 'btn-primary' : ''}`}
            style={{ flexShrink: 0 }}
            onClick={(e) => {
              e.stopPropagation();
              onToggleJoin();
            }}
          >
            {joined ? <Check size={14} /> : null}
            {joined ? 'Member' : 'Join'}
          </button>
        </div>
      </div>
    </article>
  );
}
