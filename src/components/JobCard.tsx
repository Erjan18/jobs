import { MapPin, Clock, Bookmark, BookmarkCheck, DollarSign } from 'lucide-react';
import { Job, EMPLOYMENT_TYPES } from '../lib/types';

interface JobCardProps {
  job: Job;
  isSaved?: boolean;
  onSave?: (jobId: string) => void;
  onClick: (jobId: string) => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  'IT': 'bg-blue-100 text-blue-700',
  'Маркетинг': 'bg-orange-100 text-orange-700',
  'Дизайн': 'bg-pink-100 text-pink-700',
  'Продажи': 'bg-green-100 text-green-700',
  'Образование': 'bg-yellow-100 text-yellow-700',
  'Финансы': 'bg-cyan-100 text-cyan-700',
  'Стажировки для студентов': 'bg-purple-100 text-purple-700',
};

export default function JobCard({ job, isSaved = false, onSave, onClick }: JobCardProps) {
  const employmentLabel = EMPLOYMENT_TYPES.find(t => t.value === job.employment_type)?.label || job.employment_type;
  const categoryColor = CATEGORY_COLORS[job.category] || 'bg-slate-100 text-slate-700';

  function formatSalary() {
    if (!job.salary_min && !job.salary_max) return null;
    if (job.salary_min && job.salary_max)
      return `${job.salary_min.toLocaleString()} – ${job.salary_max.toLocaleString()} сом`;
    if (job.salary_min) return `от ${job.salary_min.toLocaleString()} сом`;
    return `до ${job.salary_max!.toLocaleString()} сом`;
  }

  const salary = formatSalary();

  return (
    <div
      className="group bg-white border border-slate-200 rounded-xl p-5 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer relative"
      onClick={() => onClick(job.id)}
    >
      {onSave && (
        <button
          onClick={e => { e.stopPropagation(); onSave(job.id); }}
          className="absolute top-4 right-4 text-slate-400 hover:text-blue-600 transition-colors"
          title={isSaved ? 'Убрать из избранного' : 'Добавить в избранное'}
        >
          {isSaved ? <BookmarkCheck size={18} className="text-blue-600" /> : <Bookmark size={18} />}
        </button>
      )}

      <div className="pr-8">
        <div className="flex flex-wrap gap-2 mb-3">
          <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${categoryColor}`}>
            {job.category}
          </span>
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
            {employmentLabel}
          </span>
        </div>

        <h3 className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 mb-1">
          {job.title}
        </h3>
        <p className="text-sm font-medium text-slate-600 mb-3">{job.company}</p>

        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <MapPin size={12} /> {job.city}
          </span>
          {salary && (
            <span className="flex items-center gap-1 text-emerald-600 font-medium">
              <DollarSign size={12} /> {salary}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Clock size={12} />
            {new Date(job.created_at).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}
          </span>
        </div>
      </div>
    </div>
  );
}
