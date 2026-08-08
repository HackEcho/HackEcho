import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { Bug } from 'lucide-react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Landing } from './pages/Landing';

const AuthPage = lazy(() => import('./pages/AuthPage').then((m) => ({ default: m.AuthPage })));
const Learn = lazy(() => import('./pages/Learn').then((m) => ({ default: m.Learn })));
const TrackMap = lazy(() => import('./pages/TrackMap').then((m) => ({ default: m.TrackMap })));
const LevelPage = lazy(() => import('./pages/LevelPage').then((m) => ({ default: m.LevelPage })));
const Dashboard = lazy(() => import('./pages/Dashboard').then((m) => ({ default: m.Dashboard })));
const Profile = lazy(() => import('./pages/Profile').then((m) => ({ default: m.Profile })));
const Settings = lazy(() => import('./pages/Settings').then((m) => ({ default: m.Settings })));
const Friends = lazy(() => import('./pages/Friends').then((m) => ({ default: m.Friends })));
const Messages = lazy(() => import('./pages/Messages').then((m) => ({ default: m.Messages })));
const Dm = lazy(() => import('./pages/Dm').then((m) => ({ default: m.Dm })));
const Rooms = lazy(() => import('./pages/Rooms').then((m) => ({ default: m.Rooms })));
const Room = lazy(() => import('./pages/Room').then((m) => ({ default: m.Room })));
const Leaderboard = lazy(() => import('./pages/Leaderboard').then((m) => ({ default: m.Leaderboard })));
const Donate = lazy(() => import('./pages/Donate').then((m) => ({ default: m.Donate })));
const Privacy = lazy(() => import('./pages/Privacy').then((m) => ({ default: m.Privacy })));
const Terms = lazy(() => import('./pages/Terms').then((m) => ({ default: m.Terms })));
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <>
      <ScrollToTop />
      <Header />
      <main>
        <Suspense
          fallback={
            <div className="container-narrow center" style={{ paddingTop: 80 }}>
              <p className="muted">Loading...</p>
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/learn" element={<Learn />} />
            <Route path="/tracks/:key" element={<TrackMap />} />
            <Route path="/level/:slug" element={<LevelPage />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile/:username" element={<Profile />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/friends" element={<Friends />} />
            <Route path="/messages" element={<Messages />} />
            <Route path="/dm" element={<Dm />} />
            <Route path="/dm/:username" element={<Dm />} />
            <Route path="/rooms" element={<Rooms />} />
            <Route path="/rooms/:key" element={<Room />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/donate" element={<Donate />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

function NotFound() {
  return (
    <div className="container-narrow center" style={{ paddingTop: 80 }}>
      <Bug size={60} color="var(--dim)" aria-hidden="true" />
      <h1>404: glitch in the grid</h1>
      <p className="muted">That page doesn't exist (or a glitch ate it).</p>
      <a href="/" className="btn btn-primary">Back to safety</a>
    </div>
  );
}
