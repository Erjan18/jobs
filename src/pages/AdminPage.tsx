import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Eye, Users, Briefcase, FileText, X, Save, AlertTriangle, Download } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Job, Application, Profile, CATEGORIES, CITIES, EMPLOYMENT_TYPES, STATUS_LABELS, STATUS_COLORS } from '../lib/types';

interface AdminPageProps {
  navigate: (path: string) => void;
}

const EMPTY_JOB: Partial<Job> = {
  title: '', company: '', city: 'Бишкек', salary_min: undefined, salary_max: undefined,
  employment_type: 'full-time', category: 'IT',
  description: '', requirements: '', responsibilities: '', contacts: '', is_active: true,
};

export default function AdminPage({ navigate }: AdminPageProps) {
  const { user, profile } = useAuth();
  const [tab, setTab] = useState<'jobs' | 'applications' | 'users'>('jobs');

  // Jobs state
  const [jobs, setJobs] = useState<Job[]>([]);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [editJob, setEditJob] = useState<Partial<Job> | null>(null);
  const [isNewJob, setIsNewJob] = useState(false);
  const [jobSaving, setJobSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  // Applications state
  const [applications, setApplications] = useState<(Application & { profiles?: Profile })[]>([]);
  const [appsLoading, setAppsLoading] = useState(false);

  // Users state
  const [users, setUsers] = useState<Profile[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);

  const [stats, setStats] = useState({ jobs: 0, applications: 0, users: 0 });

  useEffect(() => {
    if (profile?.role !== 'admin') return;
    fetchJobs();
    Promise.all([
      supabase.from('jobs').select('*', { count: 'exact', head: true }),
      supabase.from('applications').select('*', { count: 'exact', head: true }),
      supabase.from('profiles').select('*', { count: 'exact', head: true }),
    ]).then(([j, a, u]) => setStats({ jobs: j.count || 0, applications: a.count || 0, users: u.count || 0 }));
  }, [profile]);

  useEffect(() => {
    if (tab === 'applications' && applications.length === 0) fetchApplications();
    if (tab === 'users' && users.length === 0) fetchUsers();
  }, [tab]);

  async function fetchJobs() {
    setJobsLoading(true);
    const { data } = await supabase.from('jobs').select('*').order('created_at', { ascending: false });
    setJobs(data || []);
    setJobsLoading(false);
  }

  async function fetchApplications() {
    setAppsLoading(true);
    const { data } = await supabase
      .from('applications')
      .select('*, jobs(title, company), profiles(full_name, email)')
      .order('created_at', { ascending: false });
    setApplications((data as (Application & { profiles?: Profile })[]) || []);
    setAppsLoading(false);
  }

  async function fetchUsers() {
    setUsersLoading(true);
    const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
    setUsers((data as Profile[]) || []);
    setUsersLoading(false);
  }

  async function handleSaveJob(e: React.FormEvent) {
    e.preventDefault();
    if (!editJob || !user) return;
    setJobSaving(true);
    if (isNewJob) {
      await supabase.from('jobs').insert({ ...editJob, created_by: user.id });
    } else {
      await supabase.from('jobs').update(editJob).eq('id', editJob.id!);
    }
    setEditJob(null);
    setIsNewJob(false);
    setJobSaving(false);
    fetchJobs();
    setStats(s => ({ ...s, jobs: isNewJob ? s.jobs + 1 : s.jobs }));
  }

  async function handleDeleteJob(id: string) {
    await supabase.from('jobs').delete().eq('id', id);
    setJobs(prev => prev.filter(j => j.id !== id));
    setDeleteConfirm(null);
    setStats(s => ({ ...s, jobs: s.jobs - 1 }));
  }

  async function handleUpdateApplicationStatus(appId: string, status: string) {
    await supabase.from('applications').update({ status }).eq('id', appId);
    setApplications(prev => prev.map(a => a.id === appId ? { ...a, status: status as Application['status'] } : a));
  }

  async function handleDeleteApplication(appId: string) {
    await supabase.from('applications').delete().eq('id', appId);
    setApplications(prev => prev.filter(a => a.id !== appId));
    setStats(s => ({ ...s, applications: s.applications - 1 }));
  }

  async function handleToggleUserRole(userId: string, currentRole: string) {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    await supabase.from('profiles').update({ role: newRole }).eq('id', userId);
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole as Profile['role'] } : u));
  }

  if (!profile || profile.role !== 'admin') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center max-w-sm px-4">
          <AlertTriangle size={40} className="text-amber-500 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-slate-900 mb-2">Доступ запрещён</h2>
          <p className="text-slate-500 text-sm mb-4">У вас нет прав для доступа к этой странице.</p>
          <button onClick={() => navigate('/')} className="text-blue-600 hover:underline text-sm">На главную</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Панель администратора</h1>
          <p className="text-slate-500 text-sm mt-1">Управление вакансиями, заявками и пользователями</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { icon: <Briefcase size={20} />, value: stats.jobs, label: 'Вакансий', color: 'text-blue-600 bg-blue-50' },
            { icon: <FileText size={20} />, value: stats.applications, label: 'Заявок', color: 'text-emerald-600 bg-emerald-50' },
            { icon: <Users size={20} />, value: stats.users, label: 'Пользователей', color: 'text-orange-600 bg-orange-50' },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${s.color}`}>{s.icon}</div>
              <div>
                <p className="text-xl font-bold text-slate-900">{s.value}</p>
                <p className="text-xs text-slate-500">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-slate-100 rounded-xl p-1 mb-6 w-fit">
          {[
            { key: 'jobs', label: 'Вакансии' },
            { key: 'applications', label: 'Заявки' },
            { key: 'users', label: 'Пользователи' },
          ].map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key as typeof tab)}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${tab === t.key ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* JOBS TAB */}
        {tab === 'jobs' && (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-semibold text-slate-800">Управление вакансиями</h2>
              <button
                onClick={() => { setEditJob({ ...EMPTY_JOB }); setIsNewJob(true); }}
                className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg text-sm transition-colors"
              >
                <Plus size={15} /> Добавить вакансию
              </button>
            </div>
            {jobsLoading ? (
              <div className="p-5 space-y-3">
                {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-12 bg-slate-100 rounded-lg animate-pulse" />)}
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {jobs.map(job => (
                  <div key={job.id} className="px-5 py-3.5 flex items-center gap-3 hover:bg-slate-50 transition-colors">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-slate-800 text-sm truncate">{job.title}</p>
                        {!job.is_active && (
                          <span className="text-xs bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">Неактивна</span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">{job.company} · {job.city} · {job.category}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => navigate(`/jobs/${job.id}`)}
                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Просмотр"
                      >
                        <Eye size={15} />
                      </button>
                      <button
                        onClick={() => { setEditJob({ ...job }); setIsNewJob(false); }}
                        className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                        title="Редактировать"
                      >
                        <Edit2 size={15} />
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(job.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Удалить"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
                {jobs.length === 0 && (
                  <div className="p-10 text-center text-slate-500 text-sm">Вакансий пока нет</div>
                )}
              </div>
            )}
          </div>
        )}

        {/* APPLICATIONS TAB */}
        {tab === 'applications' && (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200">
              <h2 className="font-semibold text-slate-800">Заявки соискателей</h2>
            </div>
            {appsLoading ? (
              <div className="p-5 space-y-3">
                {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-14 bg-slate-100 rounded-lg animate-pulse" />)}
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {applications.map(app => (
                  <div key={app.id} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-800 text-sm">{(app as Application & { jobs?: Job }).jobs?.title || 'Вакансия'}</p>
                      <p className="text-xs text-slate-500">
                        {(app as Application & { profiles?: Profile }).profiles?.full_name || (app as Application & { profiles?: Profile }).profiles?.email || 'Соискатель'} ·{' '}
                        {new Date(app.created_at).toLocaleDateString('ru-RU')}
                      </p>
                      {app.cover_letter && (
                        <p className="text-xs text-slate-400 mt-0.5 line-clamp-1 italic">"{app.cover_letter}"</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {app.resume_url && (
                        <button
                          onClick={async () => {
                            const { data } = await supabase.storage.from('resumes').createSignedUrl(app.resume_url, 3600);
                            if (data?.signedUrl) window.open(data.signedUrl, '_blank');
                          }}
                          className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 border border-blue-200 hover:bg-blue-50 rounded-lg px-2 py-1 transition-colors"
                          title="Скачать резюме"
                        >
                          <Download size={12} /> Резюме
                        </button>
                      )}
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_COLORS[app.status]}`}>
                        {STATUS_LABELS[app.status]}
                      </span>
                      <select
                        value={app.status}
                        onChange={e => handleUpdateApplicationStatus(app.id, e.target.value)}
                        className="text-xs border border-slate-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      >
                        <option value="pending">На рассмотрении</option>
                        <option value="reviewed">Просмотрено</option>
                        <option value="accepted">Принято</option>
                        <option value="rejected">Отклонено</option>
                      </select>
                      <button
                        onClick={() => handleDeleteApplication(app.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Удалить заявку"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
                {applications.length === 0 && (
                  <div className="p-10 text-center text-slate-500 text-sm">Заявок пока нет</div>
                )}
              </div>
            )}
          </div>
        )}

        {/* USERS TAB */}
        {tab === 'users' && (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200">
              <h2 className="font-semibold text-slate-800">Управление пользователями</h2>
            </div>
            {usersLoading ? (
              <div className="p-5 space-y-3">
                {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-12 bg-slate-100 rounded-lg animate-pulse" />)}
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {users.map(u => (
                  <div key={u.id} className="px-5 py-3.5 flex items-center gap-3">
                    <div className="w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-blue-600 font-semibold text-sm">
                        {(u.full_name || u.email || '?')[0].toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-800 text-sm">{u.full_name || 'Без имени'}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${u.role === 'admin' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'}`}>
                        {u.role === 'admin' ? 'Админ' : 'Пользователь'}
                      </span>
                      {u.id !== user?.id && (
                        <button
                          onClick={() => handleToggleUserRole(u.id, u.role)}
                          className="text-xs text-slate-400 hover:text-blue-600 underline"
                        >
                          {u.role === 'admin' ? 'Убрать права' : 'Сделать админом'}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                {users.length === 0 && (
                  <div className="p-10 text-center text-slate-500 text-sm">Пользователей нет</div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Edit/Create Job Modal */}
      {editJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="h-1 bg-gradient-to-r from-blue-500 to-cyan-500" />
            <div className="p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-xl font-bold text-slate-900">
                  {isNewJob ? 'Новая вакансия' : 'Редактировать вакансию'}
                </h2>
                <button onClick={() => { setEditJob(null); setIsNewJob(false); }} className="text-slate-400 hover:text-slate-600">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleSaveJob} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Название *</label>
                    <input required value={editJob.title || ''} onChange={e => setEditJob(p => ({ ...p!, title: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Компания *</label>
                    <input required value={editJob.company || ''} onChange={e => setEditJob(p => ({ ...p!, company: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Город</label>
                    <select value={editJob.city || 'Бишкек'} onChange={e => setEditJob(p => ({ ...p!, city: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                      {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Категория</label>
                    <select value={editJob.category || 'IT'} onChange={e => setEditJob(p => ({ ...p!, category: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                      {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Тип занятости</label>
                    <select value={editJob.employment_type || 'full-time'} onChange={e => setEditJob(p => ({ ...p!, employment_type: e.target.value as Job['employment_type'] }))}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                      {EMPLOYMENT_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Зарплата от (сом)</label>
                    <input type="number" value={editJob.salary_min || ''} onChange={e => setEditJob(p => ({ ...p!, salary_min: Number(e.target.value) || undefined }))}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="30000" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Зарплата до (сом)</label>
                    <input type="number" value={editJob.salary_max || ''} onChange={e => setEditJob(p => ({ ...p!, salary_max: Number(e.target.value) || undefined }))}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="60000" />
                  </div>
                </div>
                {[
                  { key: 'description', label: 'Описание *', required: true },
                  { key: 'responsibilities', label: 'Обязанности (по одной на строку)', required: false },
                  { key: 'requirements', label: 'Требования (по одному на строку)', required: false },
                  { key: 'contacts', label: 'Контакты *', required: true },
                ].map(({ key, label, required }) => (
                  <div key={key}>
                    <label className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
                    <textarea
                      required={required}
                      value={(editJob as Record<string, unknown>)[key] as string || ''}
                      onChange={e => setEditJob(p => ({ ...p!, [key]: e.target.value }))}
                      rows={key === 'description' ? 3 : 2}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    />
                  </div>
                ))}
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="is_active" checked={editJob.is_active ?? true}
                    onChange={e => setEditJob(p => ({ ...p!, is_active: e.target.checked }))}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                  <label htmlFor="is_active" className="text-sm text-slate-700">Вакансия активна</label>
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => { setEditJob(null); setIsNewJob(false); }}
                    className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 text-sm font-medium transition-colors">
                    Отмена
                  </button>
                  <button type="submit" disabled={jobSaving}
                    className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg font-semibold text-sm flex items-center justify-center gap-2 transition-colors">
                    {jobSaving ? 'Сохранение...' : <><Save size={15} /> {isNewJob ? 'Создать' : 'Сохранить'}</>}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                <Trash2 size={18} className="text-red-600" />
              </div>
              <div>
                <p className="font-semibold text-slate-900">Удалить вакансию?</p>
                <p className="text-sm text-slate-500">Это действие нельзя отменить</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 text-sm font-medium">
                Отмена
              </button>
              <button onClick={() => handleDeleteJob(deleteConfirm)}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold text-sm">
                Удалить
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
