import { useState, useEffect } from 'react';
import { UserCircle, Save, Briefcase, Clock, CheckCircle, XCircle, Eye } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Application, STATUS_LABELS, STATUS_COLORS } from '../lib/types';
import ResumeUpload from '../components/ResumeUpload';

interface ProfilePageProps {
  navigate: (path: string) => void;
  onOpenAuth: () => void;
}

export default function ProfilePage({ navigate, onOpenAuth }: ProfilePageProps) {
  const { user, profile, refreshProfile } = useAuth();
  const [tab, setTab] = useState<'profile' | 'applications'>('profile');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [bio, setBio] = useState('');
  const [resumeUrl, setResumeUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');
  const [applications, setApplications] = useState<Application[]>([]);
  const [appsLoading, setAppsLoading] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setPhone(profile.phone || '');
      setCity(profile.city || '');
      setBio(profile.bio || '');
      setResumeUrl(profile.resume_url || '');
    }
  }, [profile]);

  useEffect(() => {
    if (tab === 'applications' && user) {
      setAppsLoading(true);
      supabase
        .from('applications')
        .select('*, jobs(*)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .then(({ data }) => {
          setApplications((data as Application[]) || []);
          setAppsLoading(false);
        });
    }
  }, [tab, user]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setSaveMsg('');
    await supabase.from('profiles').update({ full_name: fullName, phone, city, bio, resume_url: resumeUrl }).eq('id', user.id);
    await refreshProfile();
    setSaving(false);
    setSaveMsg('Данные сохранены!');
    setTimeout(() => setSaveMsg(''), 3000);
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center max-w-sm px-4">
          <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <UserCircle size={28} className="text-blue-600" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">Войдите в аккаунт</h2>
          <p className="text-slate-500 text-sm mb-6">Управляйте своим профилем и откликами на вакансии.</p>
          <button onClick={onOpenAuth} className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors">
            Войти
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-6 flex items-center gap-4">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center flex-shrink-0">
            <span className="text-white text-2xl font-bold">
              {(profile?.full_name || user.email || '?')[0].toUpperCase()}
            </span>
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">{profile?.full_name || 'Мой профиль'}</h1>
            <p className="text-sm text-slate-500">{user.email}</p>
            {profile?.role === 'admin' && (
              <span className="inline-block mt-1 text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">
                Администратор
              </span>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-slate-100 rounded-xl p-1 mb-6">
          <button
            onClick={() => setTab('profile')}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors ${tab === 'profile' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Профиль
          </button>
          <button
            onClick={() => setTab('applications')}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors ${tab === 'applications' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Мои отклики
          </button>
        </div>

        {tab === 'profile' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-6">Редактировать профиль</h2>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Полное имя</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    placeholder="Иван Иванов"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Телефон</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="+996 700 000 000"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Город</label>
                <input
                  type="text"
                  value={city}
                  onChange={e => setCity(e.target.value)}
                  placeholder="Бишкек"
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">О себе</label>
                <textarea
                  value={bio}
                  onChange={e => setBio(e.target.value)}
                  placeholder="Кратко расскажите о себе, опыте и навыках..."
                  rows={3}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm resize-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Резюме</label>
                <ResumeUpload
                  currentPath={resumeUrl}
                  onUploaded={path => setResumeUrl(path)}
                  label="Загрузить резюме (PDF, DOC, DOCX)"
                />
              </div>
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold rounded-lg transition-colors text-sm"
                >
                  <Save size={15} /> {saving ? 'Сохранение...' : 'Сохранить'}
                </button>
                {saveMsg && <span className="text-sm text-emerald-600 font-medium">{saveMsg}</span>}
              </div>
            </form>
          </div>
        )}

        {tab === 'applications' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
              <Briefcase size={18} /> Мои отклики
            </h2>
            {appsLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-16 bg-slate-100 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : applications.length === 0 ? (
              <div className="text-center py-12">
                <Briefcase size={36} className="text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 text-sm">Вы ещё не откликались на вакансии</p>
                <button
                  onClick={() => navigate('/jobs')}
                  className="mt-4 text-blue-600 hover:underline text-sm font-medium"
                >
                  Найти вакансии
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {applications.map(app => (
                  <div key={app.id} className="border border-slate-200 rounded-xl p-4 hover:bg-slate-50 transition-colors">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <button
                          onClick={() => navigate(`/jobs/${app.job_id}`)}
                          className="font-semibold text-slate-800 hover:text-blue-600 transition-colors text-sm line-clamp-1 text-left"
                        >
                          {app.jobs?.title || 'Вакансия'}
                        </button>
                        <p className="text-xs text-slate-500 mt-0.5">{app.jobs?.company} · {app.jobs?.city}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_COLORS[app.status]}`}>
                          {STATUS_LABELS[app.status]}
                        </span>
                        <button
                          onClick={() => navigate(`/jobs/${app.job_id}`)}
                          className="text-slate-400 hover:text-blue-600 transition-colors"
                        >
                          <Eye size={15} />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 mt-2 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Clock size={11} />
                        {new Date(app.created_at).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                      {app.status === 'accepted' && <CheckCircle size={13} className="text-emerald-500" />}
                      {app.status === 'rejected' && <XCircle size={13} className="text-red-400" />}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
