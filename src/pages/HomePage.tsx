import { useState, useEffect } from 'react';
import { Search, ArrowRight, Code2, Megaphone, Palette, TrendingUp, BookOpen, DollarSign, GraduationCap, MapPin, Users, Briefcase } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Job } from '../lib/types';
import JobCard from '../components/JobCard';

interface HomePageProps {
  navigate: (path: string) => void;
}

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  'IT': <Code2 size={22} />,
  'Маркетинг': <Megaphone size={22} />,
  'Дизайн': <Palette size={22} />,
  'Продажи': <TrendingUp size={22} />,
  'Образование': <BookOpen size={22} />,
  'Финансы': <DollarSign size={22} />,
  'Стажировки для студентов': <GraduationCap size={22} />,
};

const CATEGORY_BG: Record<string, string> = {
  'IT': 'bg-blue-50 text-blue-600 hover:bg-blue-100',
  'Маркетинг': 'bg-orange-50 text-orange-600 hover:bg-orange-100',
  'Дизайн': 'bg-pink-50 text-pink-600 hover:bg-pink-100',
  'Продажи': 'bg-green-50 text-green-600 hover:bg-green-100',
  'Образование': 'bg-yellow-50 text-yellow-700 hover:bg-yellow-100',
  'Финансы': 'bg-cyan-50 text-cyan-600 hover:bg-cyan-100',
  'Стажировки для студентов': 'bg-violet-50 text-violet-600 hover:bg-violet-100',
};

const STATS = [
  { icon: <Briefcase size={20} />, value: '500+', label: 'Активных вакансий' },
  { icon: <Users size={20} />, value: '2000+', label: 'Соискателей' },
  { icon: <MapPin size={20} />, value: '9', label: 'Городов КР' },
];

export default function HomePage({ navigate }: HomePageProps) {
  const [search, setSearch] = useState('');
  const [recentJobs, setRecentJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('jobs')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(6)
      .then(({ data }) => {
        setRecentJobs(data || []);
        setLoading(false);
      });
  }, []);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    navigate(`/jobs?q=${encodeURIComponent(search)}`);
  }

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-500 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-blue-500/20 border border-blue-400/30 rounded-full px-4 py-1.5 text-sm text-blue-300 mb-6">
              <span className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
              Сотни новых вакансий каждую неделю
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight mb-6">
              Найди работу своей мечты в{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">
                Кыргызстане
              </span>
            </h1>
            <p className="text-lg text-slate-300 mb-10 max-w-xl mx-auto">
              Тысячи вакансий и стажировок от ведущих компаний страны. Найди подходящую работу за минуты.
            </p>
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 max-w-xl mx-auto">
              <div className="relative flex-1">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Должность, компания или ключевое слово..."
                  className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:bg-white/15 backdrop-blur-sm"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3.5 bg-blue-600 hover:bg-blue-500 font-semibold rounded-xl transition-colors whitespace-nowrap flex items-center justify-center gap-2"
              >
                Найти <ArrowRight size={16} />
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-3 divide-x divide-slate-200">
            {STATS.map(stat => (
              <div key={stat.label} className="flex flex-col sm:flex-row items-center justify-center gap-3 py-6 px-4">
                <div className="text-blue-600">{stat.icon}</div>
                <div className="text-center sm:text-left">
                  <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                  <p className="text-xs text-slate-500">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">Категории вакансий</h2>
            <p className="text-slate-500">Выберите направление и найдите работу в своей сфере</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {Object.entries(CATEGORY_ICONS).map(([category, icon]) => (
              <button
                key={category}
                onClick={() => navigate(`/jobs?category=${encodeURIComponent(category)}`)}
                className={`flex flex-col items-center gap-3 p-5 rounded-xl border border-transparent transition-all ${CATEGORY_BG[category] || 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}
              >
                <div className="w-12 h-12 rounded-xl bg-white/70 flex items-center justify-center shadow-sm">
                  {icon}
                </div>
                <span className="text-sm font-semibold text-center leading-tight">{category}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Recent jobs */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Свежие вакансии</h2>
              <p className="text-slate-500 mt-1">Последние предложения от работодателей</p>
            </div>
            <button
              onClick={() => navigate('/jobs')}
              className="hidden sm:flex items-center gap-1.5 text-blue-600 hover:text-blue-700 font-medium text-sm"
            >
              Все вакансии <ArrowRight size={15} />
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-slate-100 rounded-xl h-36 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentJobs.map(job => (
                <JobCard
                  key={job.id}
                  job={job}
                  onClick={id => navigate(`/jobs/${id}`)}
                />
              ))}
            </div>
          )}

          <div className="text-center mt-8">
            <button
              onClick={() => navigate('/jobs')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors"
            >
              Смотреть все вакансии <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gradient-to-r from-blue-600 to-cyan-600 text-white">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold mb-4">Готовы начать карьеру?</h2>
          <p className="text-blue-100 mb-8 text-lg">
            Создайте аккаунт, заполните профиль и откликайтесь на вакансии в один клик.
          </p>
          <button
            onClick={() => navigate('/jobs')}
            className="px-8 py-3.5 bg-white text-blue-700 font-bold rounded-xl hover:bg-blue-50 transition-colors"
          >
            Найти работу
          </button>
        </div>
      </section>
    </div>
  );
}
