import { useMemo, useState } from 'react';
import { Compass, Heart } from 'lucide-react';
import { useAtlas } from '../context/atlasContext';
import type { SpotType } from '../types';
import { SpotFeedCard } from './ExploreView';

export function FavoritesView() {
  const {
    spots,
    favorites,
    toggleFavorite,
    setSelectedSpot,
    focusOnSpot,
    setView,
  } = useAtlas();

  const [filter, setFilter] = useState<'all' | SpotType>('all');

  const allFavSpots = useMemo(
    () => spots.filter((s) => favorites.includes(s.id)),
    [spots, favorites]
  );

  const visibleFavs = useMemo(
    () => (filter === 'all' ? allFavSpots : allFavSpots.filter((s) => s.type === filter)),
    [allFavSpots, filter]
  );

  const counts = {
    all: allFavSpots.length,
    spot: allFavSpots.filter((s) => s.type === 'spot').length,
    jam: allFavSpots.filter((s) => s.type === 'jam').length,
    cypher: allFavSpots.filter((s) => s.type === 'cypher').length,
  };

  return (
    <main className="page-shell">
      <div className="page-header">
        <div>
          <h1>Saved Spots &amp; Jams</h1>
          <p className="page-subtitle">
            Your personal bucket list of floors, cyphers, and upcoming battles.
          </p>
        </div>
      </div>

      {allFavSpots.length === 0 ? (
        <div className="empty-state">
          <Heart size={38} />
          <h3>No Favorites Saved Yet</h3>
          <p>
            Tap the heart icon on any training spot, jam, or cypher to keep it ready for
            your next trip.
          </p>
          <button className="btn btn-primary" onClick={() => setView('explore')}>
            <Compass size={16} /> Explore Map
          </button>
        </div>
      ) : (
        <>
          <div className="chip-row" style={{ marginBottom: 20 }}>
            <button
              className={`chip ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All ({counts.all})
            </button>
            <button
              className={`chip ${filter === 'spot' ? 'active' : ''}`}
              onClick={() => setFilter('spot')}
            >
              Training Spots ({counts.spot})
            </button>
            <button
              className={`chip ${filter === 'jam' ? 'active' : ''}`}
              onClick={() => setFilter('jam')}
            >
              Jams / Battles ({counts.jam})
            </button>
            <button
              className={`chip ${filter === 'cypher' ? 'active' : ''}`}
              onClick={() => setFilter('cypher')}
            >
              Open Cyphers ({counts.cypher})
            </button>
          </div>

          {visibleFavs.length === 0 ? (
            <div className="empty-state">
              <h3>No saved {filter}s yet</h3>
              <p>Try switching to another filter chip above.</p>
            </div>
          ) : (
            <div className="cards-grid">
              {visibleFavs.map((spot) => (
                <SpotFeedCard
                  key={spot.id}
                  spot={spot}
                  isFav
                  onSelect={() => {
                    setSelectedSpot(spot);
                    focusOnSpot(spot);
                  }}
                  onToggleFavorite={() => toggleFavorite(spot.id)}
                />
              ))}
            </div>
          )}
        </>
      )}
    </main>
  );
}
