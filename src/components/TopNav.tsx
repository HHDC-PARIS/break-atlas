import { useState } from 'react';
import {
  Calendar,
  Compass,
  Dumbbell,
  Flame,
  Heart,
  Menu,
  Plus,
  Rss,
  Settings,
  User,
  Users,
  X,
} from 'lucide-react';
import { useAtlas } from '../context/atlasContext';
import type { NavView } from '../types';

export function TopNav() {
  const {
    view,
    setView,
    favorites,
    spots,
    crews,
    profile,
    openAddSpot,
    openAuthModal,
  } = useAtlas();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const upcomingCount = spots.filter((s) => Boolean(s.eventDate)).length;
  const trainingSpotCount = spots.filter((s) => s.type === 'spot').length;
  const cypherCount = spots.filter((s) => s.type === 'cypher' || s.type === 'jam').length;

  const primaryNavItems: {
    id: NavView;
    label: string;
    drawerLabel: string;
    icon: typeof Compass;
    badge?: number | string;
  }[] = [
    { id: 'explore', label: 'Explore', drawerLabel: 'Explore Map', icon: Compass },
    {
      id: 'calendar',
      label: 'Battles',
      drawerLabel: 'Battles Calendar',
      icon: Calendar,
      badge: upcomingCount,
    },
    {
      id: 'spots',
      label: 'Spots',
      drawerLabel: 'Training Spots',
      icon: Dumbbell,
      badge: trainingSpotCount,
    },
    {
      id: 'jams',
      label: 'Cyphers',
      drawerLabel: 'Jams & Cyphers',
      icon: Flame,
      badge: cypherCount,
    },
    {
      id: 'crews',
      label: 'Crews',
      drawerLabel: 'Crews Directory',
      icon: Users,
      badge: crews.length,
    },
    {
      id: 'feed',
      label: 'Live & RSS',
      drawerLabel: 'Live Feed & RSS',
      icon: Rss,
    },
  ];

  const utilityDrawerItems: {
    id: NavView;
    label: string;
    icon: typeof Heart;
    badge?: number;
  }[] = [
    { id: 'favorites', label: 'Favorites', icon: Heart, badge: favorites.length },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleSelect = (id: NavView) => {
    setView(id);
    setDrawerOpen(false);
  };

  const initials = (profile?.displayName || 'B')
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <header className="topnav">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            id="mobile-menu-toggle"
            className="mobile-menu-btn"
            aria-label="Open navigation menu"
            onClick={() => setDrawerOpen(true)}
          >
            <Menu size={20} />
          </button>

          <button
            id="brand-home-btn"
            className="brand-btn"
            onClick={() => handleSelect('explore')}
          >
            <span className="brand-mark" aria-hidden="true">
              <Compass size={19} strokeWidth={2.25} />
            </span>
            <span className="brand-text">
              <span className="brand-title">Break Atlas</span>
              <span className="brand-subtitle">Worldwide Breaking Locator</span>
            </span>
          </button>
        </div>

        <nav className="nav-links" aria-label="Main navigation">
          {primaryNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                id={`nav-${item.id}`}
                className={`nav-tab ${view === item.id ? 'active' : ''}`}
                onClick={() => handleSelect(item.id)}
              >
                <Icon size={15} />
                <span>{item.label}</span>
                {item.badge !== undefined && item.badge !== 0 && (
                  <span className="nav-badge">{item.badge}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="nav-actions">
          <button
            id="nav-favorites"
            type="button"
            className={`nav-icon-action ${view === 'favorites' ? 'active' : ''}`}
            aria-label={`Favorites (${favorites.length})`}
            title={`Favorites (${favorites.length})`}
            onClick={() => handleSelect('favorites')}
          >
            <Heart size={16} fill={view === 'favorites' ? 'currentColor' : 'none'} />
            {favorites.length > 0 && (
              <span className="nav-icon-count">{favorites.length}</span>
            )}
          </button>

          <button
            id="nav-settings"
            type="button"
            className={`nav-icon-action ${view === 'settings' ? 'active' : ''}`}
            aria-label="Settings"
            title="Settings"
            onClick={() => handleSelect('settings')}
          >
            <Settings size={16} />
          </button>

          <button
            id="add-spot-btn"
            className="btn btn-primary btn-sm"
            onClick={openAddSpot}
          >
            <Plus size={15} />
            <span className="add-spot-label">Add Spot</span>
          </button>

          {profile ? (
            <button
              id="profile-pill-btn"
              className="avatar-pill"
              onClick={() => handleSelect('profile')}
              title={`Signed in as ${profile.displayName}`}
            >
              <span className="avatar-circle">
                {profile.photoURL ? (
                  <img src={profile.photoURL} alt={profile.displayName} />
                ) : (
                  initials
                )}
              </span>
              <span className="add-spot-label">
                {profile.displayName.split(' ')[0]}
              </span>
            </button>
          ) : (
            <button
              id="sign-in-btn"
              className="btn btn-sm"
              onClick={openAuthModal}
            >
              Sign In
            </button>
          )}
        </div>
      </header>

      {drawerOpen && (
        <div
          className="drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation drawer"
          onClick={() => setDrawerOpen(false)}
        >
          <div className="mobile-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <span className="brand-title">Break Atlas</span>
              <button
                className="btn btn-ghost btn-icon"
                aria-label="Close navigation menu"
                onClick={() => setDrawerOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            {primaryNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  className={`drawer-nav-item ${view === item.id ? 'active' : ''}`}
                  onClick={() => handleSelect(item.id)}
                >
                  <span className="drawer-nav-item-left">
                    <Icon size={18} />
                    <span>{item.drawerLabel}</span>
                  </span>
                  {item.badge !== undefined && item.badge !== 0 && (
                    <span className="nav-badge">{item.badge}</span>
                  )}
                </button>
              );
            })}

            <div
              style={{
                height: 1,
                background: 'var(--border)',
                margin: '6px 0',
              }}
            />

            {utilityDrawerItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  className={`drawer-nav-item ${view === item.id ? 'active' : ''}`}
                  onClick={() => handleSelect(item.id)}
                >
                  <span className="drawer-nav-item-left">
                    <Icon size={18} />
                    <span>{item.label}</span>
                  </span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span className="nav-badge">{item.badge}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
