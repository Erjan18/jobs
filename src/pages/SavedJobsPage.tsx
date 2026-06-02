import { useState, useEffect } from 'react';
import { Bookmark, ArrowRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Job } from '../lib/types';
import JobCard from '../components/JobCard';

interface SavedJobsPageProps {
  navigate: (path: string) => void;
  onOpenAuth: () => void;
}

export default function SavedJobsPage({ navigate, onOpenAuth }: SavedJobsPageProps) {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    supabase
      .from('saved_jobs')
      .select('job_id, jobs(*)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        const jobList = ((data || []) as unknown as { job_id: string; jobs: Job }[]).map(r => r.jobs).filter(Boolean);
        setJobs(jobList);
        setSavedIds(new Set(jobList.map((j: Job) => j.id)));
        setLoading(false);
      });
  }, [user]);

  async function handleUnsave(jobId: string) {
    if (!user) return;
    await supabase.from('saved_jobs').delete().eq('user_id', user.id).eq('job_id', jobId);
    setJobs(prev => prev.filter(j => j.id !== jobId));
    setSavedIds(prev => { const s = new Set(prev); s.delete(jobId); return s; });
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center max-w-sm px-4">
          <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Bookmark size={28} className="text-blue-600" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">Войдите, чтобы увидеть избранное</h2>
          <p className="text-slate-500 text-sm mb-6">Сохраняйте интересные вакансии и возвращайтесь к ним позже.</p>
          <button
            onClick={onOpenAuth}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors"
          >
            Войти
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Bookmark size={22} className="text-blue-600" /> Избранные вакансии
          </h1>
          {!loading && <p className="text-slate-500 mt-1 text-sm">{jobs.length} сохранённых вакансий</p>}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl h-36 animate-pulse border border-slate-200" />
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-slate-200">
            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Bookmark size={28} className="text-slate-400" />
            </div>
            <h3 className="text-lg font-semibold text-slate-700 mb-2">Нет сохранённых вакансий</h3>
            <p className="text-slate-500 text-sm mb-6">Нажмите на значок закладки на карточке вакансии, чтобы сохранить её здесь.</p>
            <button
              onClick={() => navigate('/jobs')}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors text-sm"
            >
              Найти вакансии <ArrowRight size={15} />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {jobs.map(job => (
              <JobCard
                key={job.id}
                job={job}
                isSaved={savedIds.has(job.id)}
                onSave={handleUnsave}
                onClick={id => navigate(`/jobs/${id}`)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
