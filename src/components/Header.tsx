import { useState } from 'react';
import { BriefcaseIcon, Menu, X, BookmarkIcon, UserCircle, LayoutDashboard, LogOut, ChevronDown } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import AuthModal from './AuthModal';

interface HeaderProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export default function Header({ currentPath, navigate }: HeaderProps) {
  const { user, profile, signOut } = useAuth();
  const [authMode, setAuthMode] = useState<'login' | 'register' | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  function handleNav(path: string) {
    navigate(path);
    setMenuOpen(false);
  }

  async function handleSignOut() {
    await signOut();
    setDropdownOpen(false);
    navigate('/');
  }

  const isActive = (path: string) =>
    currentPath === path ? 'text-blue-600 font-semibold' : 'text-slate-600 hover:text-blue-600';

  return (
    <>
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <button
              onClick={() => handleNav('/')}
              className="flex items-center gap-2 group"
            >
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center group-hover:bg-blue-700 transition-colors">
                <BriefcaseIcon size={18} className="text-white" />
              </div>
              <span className="font-bold text-slate-900 text-lg">
                Kyrgyz<span className="text-blue-600">Jobs</span>
              </span>
            </button>

            {/* Desktop nav */}
            <nav className="hidden md:flex items-center gap-6">
              <button onClick={() => handleNav('/')} className={`text-sm transition-colors ${isActive('/')}`}>
                Главная
              </button>
              <button onClick={() => handleNav('/jobs')} className={`text-sm transition-colors ${isActive('/jobs')}`}>
                Вакансии
              </button>
              {user && (
                <button onClick={() => handleNav('/saved')} className={`text-sm transition-colors flex items-center gap-1 ${isActive('/saved')}`}>
                  <BookmarkIcon size={14} /> Избранное
                </button>
              )}
              {profile?.role === 'admin' && (
                <button onClick={() => handleNav('/admin')} className={`text-sm transition-colors flex items-center gap-1 ${isActive('/admin')}`}>
                  <LayoutDashboard size={14} /> Админ
                </button>
              )}
            </nav>

            {/* Desktop auth */}
            <div className="hidden md:flex items-center gap-3">
              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="flex items-center gap-2 py-1.5 px-3 rounded-lg hover:bg-slate-100 transition-colors"
                  >
                    <div className="w-7 h-7 bg-blue-100 rounded-full flex items-center justify-center">
                      <UserCircle size={16} className="text-blue-600" />
                    </div>
                    <span className="text-sm text-slate-700 font-medium max-w-[120px] truncate">
                      {profile?.full_name || user.email?.split('@')[0]}
                    </span>
                    <ChevronDown size={14} className="text-slate-400" />
                  </button>
                  {dropdownOpen && (
                    <div className="absolute right-0 top-full mt-1 w-44 bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden z-50">
                      <button
                        onClick={() => { handleNav('/profile'); setDropdownOpen(false); }}
                        className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                      >
                        <UserCircle size={15} /> Профиль
                      </button>
                      <button
                        onClick={handleSignOut}
                        className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <LogOut size={15} /> Выйти
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <button
                    onClick={() => setAuthMode('login')}
                    className="text-sm text-slate-600 hover:text-blue-600 font-medium transition-colors"
                  >
                    Войти
                  </button>
                  <button
                    onClick={() => setAuthMode('register')}
                    className="text-sm bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg transition-colors"
                  >
                    Регистрация
                  </button>
                </>
              )}
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden text-slate-600 hover:text-slate-900"
            >
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1">
            <button onClick={() => handleNav('/')} className="block w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg">
              Главная
            </button>
            <button onClick={() => handleNav('/jobs')} className="block w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg">
              Вакансии
            </button>
            {user && (
              <>
                <button onClick={() => handleNav('/saved')} className="block w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg">
                  Избранное
                </button>
                <button onClick={() => handleNav('/profile')} className="block w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg">
                  Профиль
                </button>
                {profile?.role === 'admin' && (
                  <button onClick={() => handleNav('/admin')} className="block w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg">
                    Админ панель
                  </button>
                )}
                <button onClick={handleSignOut} className="block w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg">
                  Выйти
                </button>
              </>
            )}
            {!user && (
              <div className="flex gap-2 pt-2">
                <button onClick={() => { setAuthMode('login'); setMenuOpen(false); }} className="flex-1 py-2 text-sm text-center text-blue-600 border border-blue-200 rounded-lg font-medium">
                  Войти
                </button>
                <button onClick={() => { setAuthMode('register'); setMenuOpen(false); }} className="flex-1 py-2 text-sm text-center bg-blue-600 text-white rounded-lg font-medium">
                  Регистрация
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {authMode && (
        <AuthModal
          mode={authMode}
          onClose={() => setAuthMode(null)}
          onSwitchMode={setAuthMode}
        />
      )}

      {dropdownOpen && (
        <div className="fixed inset-0 z-30" onClick={() => setDropdownOpen(false)} />
      )}
    </>
  );
}
