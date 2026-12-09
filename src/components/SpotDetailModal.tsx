import { useEffect, useState, type FormEvent } from 'react';
import {
  Calendar,
  Check,
  Download,
  ExternalLink,
  Heart,
  MapPin,
  Navigation,
  Share2,
  Star,
  Trophy,
  X,
} from 'lucide-react';
import { useAtlas } from '../context/atlasContext';
import {
  downloadSpotIcs,
  getAverageRating,
  getDirectionsUrl,
} from '../services/storage';
import { EntityLogo, PublicLinksBar, SafeImage } from './MediaWidgets';

const TYPE_LABEL = {
  spot: 'Training Spot',
  jam: 'Battle / Jam',
  cypher: 'Open Cypher',
} as const;

export function SpotDetailModal() {
  const {
    selectedSpot,
    setSelectedSpot,
    favorites,
    rsvps,
    toggleFavorite,
    toggleRsvp,
    addReview,
    pushToast,
  } = useAtlas();

  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');

  useEffect(() => {
    if (!selectedSpot) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedSpot(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedSpot, setSelectedSpot]);

  if (!selectedSpot) return null;

  const isFav = favorites.includes(selectedSpot.id);
  const isGoing = rsvps.includes(selectedSpot.id);
  const avgRating = getAverageRating(selectedSpot.reviews);
  const directionsUrl = getDirectionsUrl(
    selectedSpot.lat,
    selectedSpot.lng,
    `${selectedSpot.title}, ${selectedSpot.city}`
  );

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?spot=${encodeURIComponent(
      selectedSpot.id
    )}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      pushToast('Spot link copied to clipboard!', 'success');
    } catch {
      pushToast(`Share URL: ${shareUrl}`, 'info');
    }
  };

  const handlePostReview = (e: FormEvent) => {
    e.preventDefault();
    if (!reviewText.trim()) return;
    addReview(selectedSpot.id, rating, reviewText);
    setReviewText('');
    setRating(5);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={selectedSpot.title}
      onClick={() => setSelectedSpot(null)}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <button
          id="close-spot-modal"
          type="button"
          className="modal-close-btn"
          aria-label="Close spot details"
          onClick={() => setSelectedSpot(null)}
        >
          <X size={18} />
        </button>

        <div className="modal-hero-wrap">
          <SafeImage
            src={selectedSpot.image}
            alt={selectedSpot.title}
            className="modal-hero-img"
            monogram={selectedSpot.logoMonogram}
          />
          <div className="spot-card-scrim" aria-hidden="true" />
          <div className="spot-card-logo-anchor" style={{ left: 22, bottom: 14 }}>
            <EntityLogo
              logoUrl={selectedSpot.logoUrl}
              monogram={selectedSpot.logoMonogram}
              name={selectedSpot.title}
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
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span className={`type-badge ${selectedSpot.type}`}>
                {TYPE_LABEL[selectedSpot.type]}
              </span>
              {selectedSpot.tier && (
                <span className="tier-badge-inline">
                  <Trophy size={12} /> {selectedSpot.tier}
                </span>
              )}
            </div>

            {avgRating > 0 && (
              <span className="rating-pill" style={{ fontSize: '0.86rem' }}>
                <Star size={15} fill="currentColor" />
                {avgRating.toFixed(1)} ({selectedSpot.reviews.length})
              </span>
            )}
          </div>

          <h2 style={{ fontSize: '1.5rem', marginBottom: 6 }}>{selectedSpot.title}</h2>
          <div className="spot-meta-line" style={{ fontSize: '0.9rem' }}>
            <MapPin size={15} style={{ color: 'var(--accent)' }} />
            <span>
              {selectedSpot.venue ? `${selectedSpot.venue} · ` : ''}
              {selectedSpot.city}, {selectedSpot.country} ({selectedSpot.continent})
            </span>
          </div>

          <div className="spot-detail-actions">
            <a
              id="directions-link"
              href={directionsUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary"
            >
              <Navigation size={15} /> Get Directions
            </a>

            <button
              id="modal-rsvp-btn"
              type="button"
              className={`btn ${isGoing ? 'btn-primary' : ''}`}
              onClick={() => toggleRsvp(selectedSpot.id)}
            >
              {isGoing ? <Check size={15} /> : <Calendar size={15} />}
              {isGoing
                ? `Going (${selectedSpot.rsvpCount})`
                : `RSVP (${selectedSpot.rsvpCount})`}
            </button>

            <button
              id="modal-fav-btn"
              type="button"
              className="btn"
              onClick={() => toggleFavorite(selectedSpot.id)}
            >
              <Heart
                size={15}
                fill={isFav ? '#F43F5E' : 'none'}
                style={{ color: isFav ? '#F43F5E' : undefined }}
              />
              {isFav ? 'Saved' : 'Save'}
            </button>

            <button type="button" className="btn" onClick={handleShare}>
              <Share2 size={15} /> Share
            </button>

            {selectedSpot.eventDate && (
              <button
                type="button"
                className="btn"
                onClick={() => {
                  downloadSpotIcs(selectedSpot);
                  pushToast('Downloaded .ics calendar file', 'success');
                }}
              >
                <Download size={15} /> .ics
              </button>
            )}
          </div>

          <div style={{ marginBottom: 16 }}>
            <div className="info-cell-label" style={{ marginBottom: 6 }}>
              Verified Public Resources &amp; Links
            </div>
            <PublicLinksBar
              website={selectedSpot.website}
              registrationUrl={selectedSpot.registrationUrl}
              youtube={selectedSpot.youtube}
              instagram={selectedSpot.instagram}
              compact={false}
            />
          </div>

          <p
            style={{
              color: 'var(--text-secondary)',
              fontSize: '0.94rem',
              lineHeight: 1.6,
              marginBottom: 16,
            }}
          >
            {selectedSpot.description || 'No description provided yet.'}
          </p>

          {selectedSpot.categories && selectedSpot.categories.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <div className="info-cell-label" style={{ marginBottom: 6 }}>
                Battle Formats / Categories
              </div>
              <div className="mini-pill-row">
                {selectedSpot.categories.map((cat) => (
                  <span key={cat} className="mini-pill">
                    {cat}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="info-grid">
            <div className="info-cell">
              <div className="info-cell-label">Schedule</div>
              <div className="info-cell-value">{selectedSpot.schedule}</div>
            </div>
            <div className="info-cell">
              <div className="info-cell-label">Host / Local Crew</div>
              <div className="info-cell-value">{selectedSpot.crew}</div>
            </div>
            <div className="info-cell">
              <div className="info-cell-label">Floor Surface</div>
              <div className="info-cell-value">
                {selectedSpot.floorType || 'Smooth concrete / studio'}
              </div>
            </div>
            <div className="info-cell">
              <div className="info-cell-label">Entry / Contact</div>
              <div className="info-cell-value">
                {[selectedSpot.entryFee, selectedSpot.contact]
                  .filter(Boolean)
                  .join(' · ') || 'Open community access'}
              </div>
            </div>
            {selectedSpot.transit && (
              <div className="info-cell" style={{ gridColumn: '1 / -1' }}>
                <div className="info-cell-label">Public Transit &amp; Access</div>
                <div className="info-cell-value">{selectedSpot.transit}</div>
              </div>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 8,
              fontFamily: 'var(--font-mono)',
              fontSize: '0.76rem',
              color: 'var(--text-muted)',
              marginBottom: 8,
            }}
          >
            <span>
              GPS: {selectedSpot.lat.toFixed(4)}, {selectedSpot.lng.toFixed(4)}
            </span>
            {selectedSpot.sourceUrl && (
              <a
                href={selectedSpot.sourceUrl}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  color: 'var(--accent)',
                }}
              >
                <ExternalLink size={12} /> Verified Public Source
              </a>
            )}
          </div>

          {selectedSpot.tags.length > 0 && (
            <div className="tag-list">
              {selectedSpot.tags.map((tag) => (
                <span key={tag} className="tag-pill">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <section className="reviews-section">
            <h3 style={{ fontSize: '1.02rem', marginBottom: 12 }}>
              Community Reviews ({selectedSpot.reviews.length})
            </h3>

            <form
              onSubmit={handlePostReview}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                marginBottom: 16,
                padding: 14,
                borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                  Leave a floor report
                </span>
                <div className="star-picker" role="group" aria-label="Rating out of 5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      className={n <= rating ? 'lit' : ''}
                      aria-label={`Rate ${n} stars`}
                      onClick={() => setRating(n)}
                    >
                      <Star size={16} fill={n <= rating ? 'currentColor' : 'none'} />
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  id="review-text-input"
                  type="text"
                  placeholder="Floor grip, vibe, best time to pull up..."
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  style={{
                    flex: 1,
                    padding: '9px 12px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-strong)',
                    background: 'var(--surface)',
                    fontSize: '0.86rem',
                  }}
                />
                <button type="submit" className="btn btn-primary btn-sm">
                  Post
                </button>
              </div>
            </form>

            {selectedSpot.reviews.length === 0 ? (
              <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                No reviews yet. Be the first to report on this spot!
              </p>
            ) : (
              selectedSpot.reviews.map((rev) => (
                <div key={rev.id} className="review-card">
                  <div className="review-head">
                    <strong>{rev.author}</strong>
                    <span className="star-row" aria-label={`${rev.rating} out of 5 stars`}>
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} size={12} fill="currentColor" />
                      ))}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                    {rev.text}
                  </p>
                  <div
                    style={{
                      fontSize: '0.72rem',
                      color: 'var(--text-muted)',
                      fontFamily: 'var(--font-mono)',
                      marginTop: 4,
                    }}
                  >
                    {rev.createdAt}
                  </div>
                </div>
              ))
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
