import { useState } from 'react';
import { X, Send } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Job } from '../lib/types';
import ResumeUpload from './ResumeUpload';

interface ApplyModalProps {
  job: Job;
  onClose: () => void;
  onSuccess: () => void;
}

export default function ApplyModal({ job, onClose, onSuccess }: ApplyModalProps) {
  const { user, profile } = useAuth();
  const [coverLetter, setCoverLetter] = useState('');
  const [resumePath, setResumePath] = useState(profile?.resume_url || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setError('');
    setLoading(true);
    const { error: err } = await supabase.from('applications').insert({
      job_id: job.id,
      user_id: user.id,
      cover_letter: coverLetter,
      resume_url: resumePath,
    });
    setLoading(false);
    if (err) {
      if (err.code === '23505') setError('Вы уже откликнулись на эту вакансию.');
      else setError(err.message);
    } else {
      onSuccess();
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg relative overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-blue-500 to-cyan-500" />
        <div className="p-6">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X size={20} />
          </button>

          <div className="mb-5">
            <h2 className="text-xl font-bold text-slate-900">Отправить отклик</h2>
            <p className="text-sm text-slate-500 mt-0.5">
              {job.title} · {job.company}
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Резюме <span className="text-slate-400 font-normal">(PDF, DOC, DOCX)</span>
              </label>
              <ResumeUpload
                currentPath={resumePath}
                onUploaded={setResumePath}
                label="Загрузить резюме"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Сопроводительное письмо
                <span className="text-slate-400 font-normal ml-1">(необязательно)</span>
              </label>
              <textarea
                value={coverLetter}
                onChange={e => setCoverLetter(e.target.value)}
                placeholder="Расскажите, почему вы подходите на эту должность..."
                rows={4}
                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm resize-none"
              />
            </div>

            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 border border-slate-200 text-slate-600 font-medium rounded-lg hover:bg-slate-50 transition-colors text-sm"
              >
                Отмена
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 text-sm"
              >
                <Send size={15} />
                {loading ? 'Отправка...' : 'Откликнуться'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
