import { useState, useEffect } from 'react';
import { ArrowLeft, MapPin, Clock, DollarSign, Bookmark, BookmarkCheck, Share2, CheckCircle, Building2, Phone } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Job, EMPLOYMENT_TYPES } from '../lib/types';
import ApplyModal from '../components/ApplyModal';

interface JobDetailPageProps {
  jobId: string;
  navigate: (path: string) => void;
  onOpenAuth: () => void;
}

export default function JobDetailPage({ jobId, navigate, onOpenAuth }: JobDetailPageProps) {
  const { user } = useAuth();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [applySuccess, setApplySuccess] = useState(false);
  const [relatedJobs, setRelatedJobs] = useState<Job[]>([]);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const { data } = await supabase.from('jobs').select('*').eq('id', jobId).maybeSingle();
      setJob(data);
      if (data) {
        const { data: related } = await supabase
          .from('jobs')
          .select('*')
          .eq('category', data.category)
          .eq('is_active', true)
          .neq('id', jobId)
          .limit(3);
        setRelatedJobs(related || []);
      }
      setLoading(false);
    }
    load();
  }, [jobId]);

  useEffect(() => {
    if (!user || !jobId) return;
    supabase.from('saved_jobs').select('id').eq('user_id', user.id).eq('job_id', jobId).maybeSingle()
      .then(({ data }) => setIsSaved(!!data));
    supabase.from('applications').select('id').eq('user_id', user.id).eq('job_id', jobId).maybeSingle()
      .then(({ data }) => setHasApplied(!!data));
  }, [user, jobId]);

  async function handleSave() {
    if (!user) { onOpenAuth(); return; }
    if (isSaved) {
      await supabase.from('saved_jobs').delete().eq('user_id', user.id).eq('job_id', jobId);
      setIsSaved(false);
    } else {
      await supabase.from('saved_jobs').insert({ user_id: user.id, job_id: jobId });
      setIsSaved(true);
    }
  }

  function handleApply() {
    if (!user) { onOpenAuth(); return; }
    setShowApplyModal(true);
  }

  function formatSalary(job: Job) {
    if (!job.salary_min && !job.salary_max) return 'Зарплата по договорённости';
    if (job.salary_min && job.salary_max)
      return `${job.salary_min.toLocaleString()} – ${job.salary_max.toLocaleString()} сом`;
    if (job.salary_min) return `от ${job.salary_min.toLocaleString()} сом`;
    return `до ${job.salary_max!.toLocaleString()} сом`;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-white rounded-2xl h-96 animate-pulse border border-slate-200" />
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-500 mb-4">Вакансия не найдена</p>
          <button onClick={() => navigate('/jobs')} className="text-blue-600 hover:underline">
            Вернуться к списку
          </button>
        </div>
      </div>
    );
  }

  const employmentLabel = EMPLOYMENT_TYPES.find(t => t.value === job.employment_type)?.label || job.employment_type;

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => navigate('/jobs')}
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600 mb-6 transition-colors"
        >
          <ArrowLeft size={15} /> Назад к вакансиям
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 text-xs font-medium px-2.5 py-1 rounded-full mb-3">
                    {job.category}
                  </div>
                  <h1 className="text-2xl font-bold text-slate-900 mb-1">{job.title}</h1>
                  <div className="flex items-center gap-2 text-slate-600">
                    <Building2 size={15} />
                    <span className="font-medium">{job.company}</span>
                  </div>
                </div>
                <button
                  onClick={handleSave}
                  title={isSaved ? 'Убрать из избранного' : 'В избранное'}
                  className="text-slate-400 hover:text-blue-600 transition-colors mt-1"
                >
                  {isSaved ? <BookmarkCheck size={22} className="text-blue-600" /> : <Bookmark size={22} />}
                </button>
              </div>

              <div className="flex flex-wrap gap-3 text-sm">
                <span className="flex items-center gap-1.5 text-slate-600">
                  <MapPin size={14} className="text-slate-400" /> {job.city}
                </span>
                <span className="flex items-center gap-1.5 font-semibold text-emerald-600">
                  <DollarSign size={14} /> {formatSalary(job)}
                </span>
                <span className="flex items-center gap-1.5 text-slate-600">
                  <Clock size={14} className="text-slate-400" /> {employmentLabel}
                </span>
              </div>

              <div className="flex items-center gap-2 mt-2 text-xs text-slate-400">
                Опубликовано: {new Date(job.created_at).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}
              </div>
            </div>

            {/* Description */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h2 className="text-lg font-bold text-slate-900 mb-4">Описание вакансии</h2>
              <p className="text-slate-600 leading-relaxed whitespace-pre-line">{job.description}</p>
            </div>

            {/* Responsibilities */}
            {job.responsibilities && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <h2 className="text-lg font-bold text-slate-900 mb-4">Обязанности</h2>
                <ul className="space-y-2">
                  {job.responsibilities.split('\n').filter(Boolean).map((line, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-slate-600 text-sm">
                      <CheckCircle size={15} className="text-blue-500 mt-0.5 flex-shrink-0" />
                      {line.replace(/^[-•]\s*/, '')}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Requirements */}
            {job.requirements && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <h2 className="text-lg font-bold text-slate-900 mb-4">Требования</h2>
                <ul className="space-y-2">
                  {job.requirements.split('\n').filter(Boolean).map((line, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-slate-600 text-sm">
                      <CheckCircle size={15} className="text-emerald-500 mt-0.5 flex-shrink-0" />
                      {line.replace(/^[-•]\s*/, '')}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="sticky top-20 self-start space-y-4 max-h-[calc(100vh-5.5rem)] overflow-y-auto pb-2">
            {/* Apply card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              {applySuccess ? (
                <div className="text-center py-4">
                  <CheckCircle size={40} className="text-emerald-500 mx-auto mb-3" />
                  <p className="font-semibold text-slate-800">Отклик отправлен!</p>
                  <p className="text-sm text-slate-500 mt-1">Работодатель свяжется с вами</p>
                </div>
              ) : hasApplied ? (
                <div className="text-center py-4">
                  <CheckCircle size={40} className="text-blue-500 mx-auto mb-3" />
                  <p className="font-semibold text-slate-800">Вы уже откликнулись</p>
                  <p className="text-sm text-slate-500 mt-1">Ожидайте ответа работодателя</p>
                </div>
              ) : (
                <>
                  <button
                    onClick={handleApply}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors mb-3"
                  >
                    Откликнуться
                  </button>
                  <button
                    onClick={handleSave}
                    className="w-full py-2.5 border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium rounded-xl transition-colors flex items-center justify-center gap-2 text-sm"
                  >
                    {isSaved ? <BookmarkCheck size={16} className="text-blue-600" /> : <Bookmark size={16} />}
                    {isSaved ? 'В избранном' : 'Сохранить'}
                  </button>
                </>
              )}

              {/* Contacts */}
              {job.contacts && (
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <h3 className="text-sm font-semibold text-slate-700 mb-2 flex items-center gap-1.5">
                    <Phone size={13} /> Контакты
                  </h3>
                  <p className="text-sm text-slate-600 whitespace-pre-line">{job.contacts}</p>
                </div>
              )}

              <button
                onClick={() => navigator.clipboard?.writeText(window.location.href)}
                className="mt-3 w-full flex items-center justify-center gap-2 text-xs text-slate-400 hover:text-slate-600 transition-colors"
              >
                <Share2 size={12} /> Поделиться вакансией
              </button>
            </div>

            {/* Related jobs */}
            {relatedJobs.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-5">
                <h3 className="font-semibold text-slate-800 mb-3 text-sm">Похожие вакансии</h3>
                <div className="space-y-3">
                  {relatedJobs.map(rj => (
                    <button
                      key={rj.id}
                      onClick={() => navigate(`/jobs/${rj.id}`)}
                      className="block w-full text-left hover:bg-slate-50 rounded-lg p-2 transition-colors"
                    >
                      <p className="text-sm font-medium text-slate-800 line-clamp-1">{rj.title}</p>
                      <p className="text-xs text-slate-500">{rj.company} · {rj.city}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {showApplyModal && (
        <ApplyModal
          job={job}
          onClose={() => setShowApplyModal(false)}
          onSuccess={() => {
            setShowApplyModal(false);
            setHasApplied(true);
            setApplySuccess(true);
          }}
        />
      )}
    </div>
  );
}
