import { BriefcaseIcon, Mail, Phone } from 'lucide-react';

interface FooterProps {
  navigate: (path: string) => void;
}

export default function Footer({ navigate }: FooterProps) {
  return (
    <footer className="bg-slate-900 text-slate-400 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <button onClick={() => navigate('/')} className="flex items-center gap-2 mb-4 group">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <BriefcaseIcon size={18} className="text-white" />
              </div>
              <span className="font-bold text-white text-lg">
                Kyrgyz<span className="text-blue-400">Jobs</span>
              </span>
            </button>
            <p className="text-sm leading-relaxed max-w-xs">
              Ведущая платформа по поиску работы и стажировок в Кыргызстане. Найдите работу мечты уже сегодня.
            </p>
            <div className="flex flex-col gap-2 mt-4 text-sm">
              <a href="mailto:info@kyrgyzjobs.kg" className="flex items-center gap-2 hover:text-white transition-colors">
                <Mail size={14} /> info@kyrgyzjobs.kg
              </a>
              <a href="tel:+996312000000" className="flex items-center gap-2 hover:text-white transition-colors">
                <Phone size={14} /> +996 312 000 000
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4 text-sm">Навигация</h3>
            <ul className="space-y-2 text-sm">
              <li><button onClick={() => navigate('/')} className="hover:text-white transition-colors">Главная</button></li>
              <li><button onClick={() => navigate('/jobs')} className="hover:text-white transition-colors">Все вакансии</button></li>
              <li><button onClick={() => navigate('/saved')} className="hover:text-white transition-colors">Избранное</button></li>
              <li><button onClick={() => navigate('/profile')} className="hover:text-white transition-colors">Личный кабинет</button></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4 text-sm">Категории</h3>
            <ul className="space-y-2 text-sm">
              <li><button onClick={() => navigate('/jobs?category=IT')} className="hover:text-white transition-colors">IT</button></li>
              <li><button onClick={() => navigate('/jobs?category=Маркетинг')} className="hover:text-white transition-colors">Маркетинг</button></li>
              <li><button onClick={() => navigate('/jobs?category=Дизайн')} className="hover:text-white transition-colors">Дизайн</button></li>
              <li><button onClick={() => navigate('/jobs?category=Стажировки для студентов')} className="hover:text-white transition-colors">Стажировки</button></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs">
          <p>© 2025 KyrgyzJobs. Все права защищены.</p>
          <p>Бишкек, Кыргызстан</p>
        </div>
      </div>
    </footer>
  );
}
