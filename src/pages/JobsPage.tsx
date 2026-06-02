import { useState, useEffect, useCallback } from 'react';
import { Search, SlidersHorizontal, X, MapPin } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Job, CATEGORIES, CITIES, EMPLOYMENT_TYPES } from '../lib/types';
import JobCard from '../components/JobCard';

interface JobsPageProps {
  navigate: (path: string) => void;
  initialQuery?: string;
  initialCategory?: string;
}

export default function JobsPage({ navigate, initialQuery = '', initialCategory = '' }: JobsPageProps) {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(initialQuery);
  const [filterCity, setFilterCity] = useState('');
  const [filterCategory, setFilterCategory] = useState(initialCategory);
  const [filterType, setFilterType] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [total, setTotal] = useState(0);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    let query = supabase.from('jobs').select('*', { count: 'exact' }).eq('is_active', true);
    if (search) query = query.ilike('title', `%${search}%`);
    if (filterCity) query = query.eq('city', filterCity);
    if (filterCategory) query = query.eq('category', filterCategory);
    if (filterType) query = query.eq('employment_type', filterType);
    query = query.order('created_at', { ascending: false });
    const { data, count } = await query;
    setJobs(data || []);
    setTotal(count || 0);
    setLoading(false);
  }, [search, filterCity, filterCategory, filterType]);

  useEffect(() => { fetchJobs(); }, [fetchJobs]);

  useEffect(() => {
    if (!user) { setSavedIds(new Set()); return; }
    supabase
      .from('saved_jobs')
      .select('job_id')
      .eq('user_id', user.id)
      .then(({ data }) => setSavedIds(new Set((data || []).map(r => r.job_id))));
  }, [user]);

  async function handleSave(jobId: string) {
    if (!user) return;
    if (savedIds.has(jobId)) {
      await supabase.from('saved_jobs').delete().eq('user_id', user.id).eq('job_id', jobId);
      setSavedIds(prev => { const s = new Set(prev); s.delete(jobId); return s; });
    } else {
      await supabase.from('saved_jobs').insert({ user_id: user.id, job_id: jobId });
      setSavedIds(prev => new Set([...prev, jobId]));
    }
  }

  function clearFilters() {
    setSearch('');
    setFilterCity('');
    setFilterCategory('');
    setFilterType('');
  }

  const hasFilters = search || filterCity || filterCategory || filterType;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Search bar */}
      <div className="bg-white border-b border-slate-200 sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Поиск по названию вакансии..."
                className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-slate-50"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors ${showFilters ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
            >
              <SlidersHorizontal size={15} />
              <span className="hidden sm:inline">Фильтры</span>
              {hasFilters && <span className="w-2 h-2 bg-amber-400 rounded-full" />}
            </button>
          </div>

          {/* Filters */}
          {showFilters && (
            <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={filterCity}
                onChange={e => setFilterCity(e.target.value)}
                className="py-2.5 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
              >
                <option value="">Все города</option>
                {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <select
                value={filterCategory}
                onChange={e => setFilterCategory(e.target.value)}
                className="py-2.5 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
              >
                <option value="">Все категории</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <select
                value={filterType}
                onChange={e => setFilterType(e.target.value)}
                className="py-2.5 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
              >
                <option value="">Тип занятости</option>
                {EMPLOYMENT_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Results header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              {loading ? 'Загрузка...' : `${total} ${total === 1 ? 'вакансия' : total < 5 ? 'вакансии' : 'вакансий'}`}
            </h1>
            {hasFilters && (
              <div className="flex flex-wrap gap-2 mt-2">
                {search && (
                  <span className="inline-flex items-center gap-1 text-xs bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full">
                    «{search}»
                    <button onClick={() => setSearch('')}><X size={11} /></button>
                  </span>
                )}
                {filterCity && (
                  <span className="inline-flex items-center gap-1 text-xs bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full">
                    <MapPin size={11} />{filterCity}
                    <button onClick={() => setFilterCity('')}><X size={11} /></button>
                  </span>
                )}
                {filterCategory && (
                  <span className="inline-flex items-center gap-1 text-xs bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full">
                    {filterCategory}
                    <button onClick={() => setFilterCategory('')}><X size={11} /></button>
                  </span>
                )}
                {filterType && (
                  <span className="inline-flex items-center gap-1 text-xs bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full">
                    {EMPLOYMENT_TYPES.find(t => t.value === filterType)?.label}
                    <button onClick={() => setFilterType('')}><X size={11} /></button>
                  </span>
                )}
                <button onClick={clearFilters} className="text-xs text-slate-500 hover:text-red-600 underline">
                  Сбросить всё
                </button>
              </div>
            )}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl h-36 animate-pulse border border-slate-200" />
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">🔍</div>
            <h3 className="text-lg font-semibold text-slate-700 mb-2">Ничего не найдено</h3>
            <p className="text-slate-500 text-sm">Попробуйте изменить параметры поиска</p>
            <button onClick={clearFilters} className="mt-4 text-blue-600 hover:underline text-sm">
              Сбросить фильтры
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {jobs.map(job => (
              <JobCard
                key={job.id}
                job={job}
                isSaved={savedIds.has(job.id)}
                onSave={user ? handleSave : undefined}
                onClick={id => navigate(`/jobs/${id}`)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
