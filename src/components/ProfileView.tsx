import { useState, type FormEvent } from 'react';
import { Edit3, ExternalLink, LogOut, MapPin, Shield, User, X } from 'lucide-react';
import { useAtlas } from '../context/atlasContext';

export function ProfileView() {
  const {
    profile,
    spots,
    favorites,
    rsvps,
    joinedCrews,
    openAuthModal,
    logout,
    updateProfile,
  } = useAtlas();

  const [editOpen, setEditOpen] = useState(false);

  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [breakingStyle, setBreakingStyle] = useState('');
  const [yearsExperience, setYearsExperience] = useState(0);
  const [homeCrew, setHomeCrew] = useState('');
  const [instagram, setInstagram] = useState('');
  const [youtube, setYoutube] = useState('');
  const [tiktok, setTiktok] = useState('');
  const [visibility, setVisibility] = useState<'public' | 'private'>('public');

  const openEditor = () => {
    if (!profile) return;
    setDisplayName(profile.displayName);
    setBio(profile.bio);
    setCity(profile.city);
    setCountry(profile.country);
    setBreakingStyle(profile.breakingStyle);
    setYearsExperience(profile.yearsExperience);
    setHomeCrew(profile.homeCrew);
    setInstagram(profile.socialLinks.instagram);
    setYoutube(profile.socialLinks.youtube);
    setTiktok(profile.socialLinks.tiktok);
    setVisibility(profile.visibility);
    setEditOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    await updateProfile({
      displayName: displayName.trim() || 'Breaker',
      bio: bio.trim(),
      city: city.trim(),
      country: country.trim(),
      breakingStyle,
      yearsExperience: Number(yearsExperience) || 0,
      homeCrew: homeCrew.trim(),
      socialLinks: {
        instagram: instagram.trim(),
        youtube: youtube.trim(),
        tiktok: tiktok.trim(),
      },
      visibility,
    });
    setEditOpen(false);
  };

  if (!profile) {
    return (
      <main className="page-shell">
        <div className="page-header">
          <div>
            <h1>Breaker Profile</h1>
            <p className="page-subtitle">
              Track your saved spots, event RSVPs, crew affiliations, and breaking style.
            </p>
          </div>
        </div>

        <div className="empty-state">
          <User size={40} />
          <h3>Sign In to Customize Your Profile</h3>
          <p>
            Use Google Sign-In (when Firebase is connected) or create an instant Local
            Breaker Profile saved on this device.
          </p>
          <button
            id="profile-signin-btn"
            className="btn btn-primary"
            onClick={openAuthModal}
          >
            Sign In / Create Profile
          </button>
        </div>
      </main>
    );
  }

  const initials = profile.displayName
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const spotsAdded = spots.filter((s) => s.createdBy === profile.uid).length;
  const locationText =
    profile.city && profile.country
      ? `${profile.city}, ${profile.country}`
      : profile.city || profile.country || 'Location not set';

  const normalizeHandleUrl = (base: string, raw: string) => {
    if (!raw) return '';
    if (raw.startsWith('http://') || raw.startsWith('https://')) return raw;
    return `${base}${raw.replace(/^@/, '')}`;
  };

  return (
    <main className="page-shell">
      <div className="profile-hero">
        <div className="profile-identity">
          <div className="profile-avatar-lg">
            {profile.photoURL ? (
              <img src={profile.photoURL} alt={profile.displayName} />
            ) : (
              initials
            )}
          </div>
          <div>
            <h1 style={{ fontSize: '1.6rem', marginBottom: 4 }}>{profile.displayName}</h1>
            <div className="spot-meta-line" style={{ marginBottom: 6 }}>
              <MapPin size={14} />
              <span>{locationText}</span>
              <span style={{ color: 'var(--text-muted)' }}>·</span>
              <Shield size={14} />
              <span>
                {profile.authMode === 'google' ? 'Google Account' : 'Local Breaker Profile'}
              </span>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', maxWidth: 520 }}>
              {profile.bio || 'No bio yet — click Edit Profile to share your style and crew.'}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            id="edit-profile-btn"
            className="btn btn-primary"
            onClick={openEditor}
          >
            <Edit3 size={15} /> Edit Profile
          </button>
          <button className="btn" onClick={logout}>
            <LogOut size={15} /> Sign Out
          </button>
        </div>
      </div>

      <section className="stats-strip" aria-label="Breaker statistics">
        <div className="stat-card">
          <div className="stat-value">{spotsAdded}</div>
          <div className="stat-label">Spots Contributed</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{favorites.length}</div>
          <div className="stat-label">Saved Spots</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{rsvps.length}</div>
          <div className="stat-label">Jam RSVPs</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{joinedCrews.length}</div>
          <div className="stat-label">Crews Joined</div>
        </div>
      </section>

      <section className="panel-card">
        <h2>Breaker Details</h2>
        <dl className="detail-dl">
          <dt>Primary Style</dt>
          <dd>{profile.breakingStyle || 'Not specified'}</dd>

          <dt>Experience</dt>
          <dd>
            {profile.yearsExperience}{' '}
            {profile.yearsExperience === 1 ? 'year' : 'years'}
          </dd>

          <dt>Home Crew</dt>
          <dd>{profile.homeCrew || 'Independent'}</dd>

          <dt>Visibility</dt>
          <dd style={{ textTransform: 'capitalize' }}>{profile.visibility}</dd>

          <dt>Social Links</dt>
          <dd style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            {profile.socialLinks.instagram && (
              <a
                href={normalizeHandleUrl(
                  'https://instagram.com/',
                  profile.socialLinks.instagram
                )}
                target="_blank"
                rel="noreferrer"
                style={{ color: 'var(--accent)', display: 'inline-flex', alignItems: 'center', gap: 4 }}
              >
                Instagram <ExternalLink size={13} />
              </a>
            )}
            {profile.socialLinks.youtube && (
              <a
                href={normalizeHandleUrl(
                  'https://youtube.com/@',
                  profile.socialLinks.youtube
                )}
                target="_blank"
                rel="noreferrer"
                style={{ color: 'var(--accent)', display: 'inline-flex', alignItems: 'center', gap: 4 }}
              >
                YouTube <ExternalLink size={13} />
              </a>
            )}
            {profile.socialLinks.tiktok && (
              <a
                href={normalizeHandleUrl(
                  'https://tiktok.com/@',
                  profile.socialLinks.tiktok
                )}
                target="_blank"
                rel="noreferrer"
                style={{ color: 'var(--accent)', display: 'inline-flex', alignItems: 'center', gap: 4 }}
              >
                TikTok <ExternalLink size={13} />
              </a>
            )}
            {!profile.socialLinks.instagram &&
              !profile.socialLinks.youtube &&
              !profile.socialLinks.tiktok && (
                <span style={{ color: 'var(--text-muted)' }}>None added</span>
              )}
          </dd>
        </dl>
      </section>

      {editOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Edit Profile"
          onClick={() => setEditOpen(false)}
        >
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-plain">
              <h2>Edit Breaker Profile</h2>
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                onClick={() => setEditOpen(false)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>
            <div className="modal-scroll">
              <form className="form-stack" onSubmit={handleSave}>
                <div className="field">
                  <label htmlFor="edit-name">B-Boy / B-Girl Name *</label>
                  <input
                    id="edit-name"
                    required
                    maxLength={50}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                  />
                </div>

                <div className="field">
                  <label htmlFor="edit-bio">Bio (max 300 chars)</label>
                  <textarea
                    id="edit-bio"
                    maxLength={300}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Share your crew, style, favorite jams..."
                  />
                </div>

                <div className="form-row-2">
                  <div className="field">
                    <label htmlFor="edit-city">City</label>
                    <input
                      id="edit-city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Paris"
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="edit-country">Country</label>
                    <input
                      id="edit-country"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      placeholder="France"
                    />
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="field">
                    <label htmlFor="edit-style">Breaking Style</label>
                    <select
                      id="edit-style"
                      value={breakingStyle}
                      onChange={(e) => setBreakingStyle(e.target.value)}
                    >
                      <option value="All-around">All-around</option>
                      <option value="Footwork">Footwork</option>
                      <option value="Power Moves">Power Moves</option>
                      <option value="Top Rock">Top Rock</option>
                      <option value="Freezes">Freezes</option>
                      <option value="Abstract / Experimental">Abstract / Experimental</option>
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="edit-exp">Years Experience</label>
                    <input
                      id="edit-exp"
                      type="number"
                      min={0}
                      max={60}
                      value={yearsExperience}
                      onChange={(e) => setYearsExperience(Number(e.target.value))}
                    />
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="field">
                    <label htmlFor="edit-crew">Home Crew</label>
                    <input
                      id="edit-crew"
                      value={homeCrew}
                      onChange={(e) => setHomeCrew(e.target.value)}
                      placeholder="Paris City Breakers"
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="edit-vis">Profile Visibility</label>
                    <select
                      id="edit-vis"
                      value={visibility}
                      onChange={(e) =>
                        setVisibility(e.target.value as 'public' | 'private')
                      }
                    >
                      <option value="public">Public</option>
                      <option value="private">Private</option>
                    </select>
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="field">
                    <label htmlFor="edit-ig">Instagram</label>
                    <input
                      id="edit-ig"
                      value={instagram}
                      onChange={(e) => setInstagram(e.target.value)}
                      placeholder="@username"
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="edit-yt">YouTube</label>
                    <input
                      id="edit-yt"
                      value={youtube}
                      onChange={(e) => setYoutube(e.target.value)}
                      placeholder="@channel or URL"
                    />
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="edit-tt">TikTok</label>
                  <input
                    id="edit-tt"
                    value={tiktok}
                    onChange={(e) => setTiktok(e.target.value)}
                    placeholder="@username"
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => setEditOpen(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Save Changes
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
