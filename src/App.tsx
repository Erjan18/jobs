import { useState, useEffect, useCallback } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import Header from './components/Header';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';
import HomePage from './pages/HomePage';
import JobsPage from './pages/JobsPage';
import JobDetailPage from './pages/JobDetailPage';
import ProfilePage from './pages/ProfilePage';
import SavedJobsPage from './pages/SavedJobsPage';
import AdminPage from './pages/AdminPage';

function parseHash(): { path: string; query: URLSearchParams } {
  const raw = window.location.hash.slice(1) || '/';
  const [path, search] = raw.split('?');
  return { path: path || '/', query: new URLSearchParams(search || '') };
}

function AppContent() {
  const [{ path, query }, setRoute] = useState(parseHash);
  const [authModal, setAuthModal] = useState<'login' | 'register' | null>(null);

  useEffect(() => {
    function onHashChange() { setRoute(parseHash()); }
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((to: string) => {
    window.location.hash = to;
  }, []);

  const openAuth = useCallback(() => setAuthModal('login'), []);

  // Match route
  let page: React.ReactNode;
  if (path === '/' || path === '') {
    page = <HomePage navigate={navigate} />;
  } else if (path === '/jobs') {
    const q = query.get('q') || '';
    const cat = query.get('category') || '';
    page = (
      <JobsPage
        key={`${q}-${cat}`}
        navigate={navigate}
        initialQuery={q}
        initialCategory={cat}
      />
    );
  } else if (path.startsWith('/jobs/')) {
    const jobId = path.slice(6);
    page = <JobDetailPage jobId={jobId} navigate={navigate} onOpenAuth={openAuth} />;
  } else if (path === '/profile') {
    page = <ProfilePage navigate={navigate} onOpenAuth={openAuth} />;
  } else if (path === '/saved') {
    page = <SavedJobsPage navigate={navigate} onOpenAuth={openAuth} />;
  } else if (path === '/admin') {
    page = <AdminPage navigate={navigate} />;
  } else {
    page = (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <p className="text-6xl font-bold text-slate-200 mb-4">404</p>
          <p className="text-slate-500 mb-4">Страница не найдена</p>
          <button onClick={() => navigate('/')} className="text-blue-600 hover:underline text-sm">
            На главную
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header currentPath={path} navigate={navigate} />
      <main className="flex-1">{page}</main>
      <Footer navigate={navigate} />
      {authModal && (
        <AuthModal
          mode={authModal}
          onClose={() => setAuthModal(null)}
          onSwitchMode={setAuthModal}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
