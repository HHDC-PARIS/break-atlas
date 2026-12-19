import { AtlasProvider } from './context/AtlasContext';
import { useAtlas } from './context/atlasContext';
import { TopNav } from './components/TopNav';
import { ExploreView } from './components/ExploreView';
import { TrainingSpotsView } from './components/TrainingSpotsView';
import { JamsView } from './components/JamsView';
import { CyphersView } from './components/CyphersView';
import { CalendarView } from './components/CalendarView';
import { CrewsView } from './components/CrewsView';
import { LiveFeedView } from './components/LiveFeedView';
import { FavoritesView } from './components/FavoritesView';
import { ProfileView } from './components/ProfileView';
import { SettingsView } from './components/SettingsView';
import { SpotDetailModal } from './components/SpotDetailModal';
import { AddSpotModal } from './components/AddSpotModal';
import { AuthModal } from './components/AuthModal';
import { ToastStack } from './components/ToastStack';

function AtlasShell() {
  const { view } = useAtlas();

  return (
    <div className="app-shell">
      <TopNav />

      {view === 'explore' && <ExploreView />}
      {view === 'spots' && <TrainingSpotsView />}
      {view === 'jams' && <JamsView />}
      {view === 'cyphers' && <CyphersView />}
      {view === 'calendar' && <CalendarView />}
      {view === 'crews' && <CrewsView />}
      {view === 'feed' && <LiveFeedView />}
      {view === 'favorites' && <FavoritesView />}
      {view === 'profile' && <ProfileView />}
      {view === 'settings' && <SettingsView />}

      <SpotDetailModal />
      <AddSpotModal />
      <AuthModal />
      <ToastStack />
    </div>
  );
}

export default function App() {
  return (
    <AtlasProvider>
      <AtlasShell />
    </AtlasProvider>
  );
}
