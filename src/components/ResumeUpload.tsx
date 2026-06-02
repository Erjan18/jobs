import { useState, useRef } from 'react';
import { Upload, FileText, X, CheckCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface ResumeUploadProps {
  currentPath?: string;
  onUploaded: (path: string) => void;
  label?: string;
}

export default function ResumeUpload({ currentPath, onUploaded, label = 'Загрузить резюме' }: ResumeUploadProps) {
  const { user } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [fileName, setFileName] = useState(() => {
    if (!currentPath) return '';
    return currentPath.split('/').pop() || '';
  });

  async function handleFile(file: File) {
    if (!user) return;
    const MAX = 5 * 1024 * 1024;
    if (file.size > MAX) { setError('Файл слишком большой. Максимум 5 МБ.'); return; }

    const ext = file.name.split('.').pop();
    const path = `${user.id}/resume.${ext}`;
    setUploading(true);
    setError('');

    const { error: upErr } = await supabase.storage.from('resumes').upload(path, file, { upsert: true });
    if (upErr) {
      setError('Ошибка загрузки файла. Попробуйте ещё раз.');
      setUploading(false);
      return;
    }

    setFileName(file.name);
    setUploading(false);
    onUploaded(path);
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.doc,.docx"
        onChange={handleChange}
        className="hidden"
      />

      {fileName ? (
        <div className="flex items-center gap-3 p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
          <CheckCircle size={18} className="text-emerald-600 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-emerald-700 truncate">{fileName}</p>
            <p className="text-xs text-emerald-600">Файл загружен</p>
          </div>
          <button
            type="button"
            onClick={() => { setFileName(''); onUploaded(''); }}
            className="text-emerald-400 hover:text-emerald-600"
          >
            <X size={15} />
          </button>
        </div>
      ) : (
        <div
          onDrop={handleDrop}
          onDragOver={e => e.preventDefault()}
          onClick={() => inputRef.current?.click()}
          className="border-2 border-dashed border-slate-200 hover:border-blue-400 rounded-lg p-5 text-center cursor-pointer transition-colors group"
        >
          {uploading ? (
            <div className="flex flex-col items-center gap-2">
              <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
              <p className="text-sm text-slate-500">Загрузка...</p>
            </div>
          ) : (
            <>
              <div className="w-10 h-10 bg-slate-100 group-hover:bg-blue-50 rounded-lg flex items-center justify-center mx-auto mb-2 transition-colors">
                <Upload size={18} className="text-slate-400 group-hover:text-blue-500" />
              </div>
              <p className="text-sm font-medium text-slate-700">{label}</p>
              <p className="text-xs text-slate-400 mt-1">PDF, DOC, DOCX · до 5 МБ</p>
              <p className="text-xs text-blue-500 mt-1">Нажмите или перетащите файл</p>
            </>
          )}
        </div>
      )}

      {!fileName && !uploading && (
        <div className="flex items-center gap-2 mt-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 font-medium"
          >
            <FileText size={13} /> Выбрать файл
          </button>
        </div>
      )}

      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}
