import { useState, type FormEvent } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { useAtlas } from '../context/atlasContext';

export function AuthModal() {
  const {
    isAuthModalOpen,
    closeAuthModal,
    firebaseReady,
    loginWithGoogle,
    loginAsLocalBreaker,
    pushToast,
  } = useAtlas();

  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isAuthModalOpen) return null;

  const handleGoogle = async () => {
    setLoading(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : 'Google Sign-In failed.',
        'warning'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLocal = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    loginAsLocalBreaker(name, city, country);
    setName('');
    setCity('');
    setCountry('');
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Sign in to Break Atlas"
      onClick={closeAuthModal}
    >
      <div className="modal-panel narrow" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header-plain">
          <h2>Join the Cypher</h2>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            aria-label="Close modal"
            onClick={closeAuthModal}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-scroll">
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 18 }}>
            Create your breaker profile to sync favorites, RSVP to jams, register crews,
            and add training spots.
          </p>

          {firebaseReady && (
            <div style={{ marginBottom: 18 }}>
              <button
                id="google-signin-btn"
                type="button"
                className="btn btn-primary"
                style={{ width: '100%' }}
                disabled={loading}
                onClick={handleGoogle}
              >
                <ShieldCheck size={17} />
                {loading ? 'Connecting to Google...' : 'Continue with Google'}
              </button>

              <div
                style={{
                  textAlign: 'center',
                  fontSize: '0.76rem',
                  color: 'var(--text-muted)',
                  margin: '14px 0',
                }}
              >
                or continue offline with a local profile
              </div>
            </div>
          )}

          <form className="form-stack" onSubmit={handleLocal}>
            <div className="field">
              <label htmlFor="local-name">B-Boy / B-Girl Name *</label>
              <input
                id="local-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., B-Boy Malik"
              />
            </div>

            <div className="form-row-2">
              <div className="field">
                <label htmlFor="local-city">City</label>
                <input
                  id="local-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Paris"
                />
              </div>
              <div className="field">
                <label htmlFor="local-country">Country</label>
                <input
                  id="local-country"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="France"
                />
              </div>
            </div>

            <button
              id="local-signin-submit"
              type="submit"
              className={`btn ${firebaseReady ? '' : 'btn-primary'}`}
              style={{ width: '100%', marginTop: 4 }}
            >
              Start as Local Breaker
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
