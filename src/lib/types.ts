export type Role = 'user' | 'admin';

export type EmploymentType = 'full-time' | 'part-time' | 'remote' | 'internship' | 'contract';

export type ApplicationStatus = 'pending' | 'reviewed' | 'accepted' | 'rejected';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  city: string;
  bio: string;
  resume_url: string;
  role: Role;
  created_at: string;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  city: string;
  salary_min: number | null;
  salary_max: number | null;
  employment_type: EmploymentType;
  category: string;
  description: string;
  requirements: string;
  responsibilities: string;
  contacts: string;
  is_active: boolean;
  created_at: string;
  created_by: string | null;
}

export interface Application {
  id: string;
  job_id: string;
  user_id: string;
  cover_letter: string;
  resume_url: string;
  status: ApplicationStatus;
  created_at: string;
  jobs?: Job;
  profiles?: Profile;
}

export interface SavedJob {
  id: string;
  user_id: string;
  job_id: string;
  created_at: string;
  jobs?: Job;
}

export const CATEGORIES = [
  'IT',
  'Маркетинг',
  'Дизайн',
  'Продажи',
  'Образование',
  'Финансы',
  'Стажировки для студентов',
] as const;

export const CITIES = [
  'Бишкек',
  'Ош',
  'Джалал-Абад',
  'Каракол',
  'Токмок',
  'Кара-Балта',
  'Узген',
  'Нарын',
  'Талас',
] as const;

export const EMPLOYMENT_TYPES: { value: EmploymentType; label: string }[] = [
  { value: 'full-time', label: 'Полная занятость' },
  { value: 'part-time', label: 'Частичная занятость' },
  { value: 'remote', label: 'Удалённо' },
  { value: 'internship', label: 'Стажировка' },
  { value: 'contract', label: 'Контракт' },
];

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  pending: 'На рассмотрении',
  reviewed: 'Просмотрено',
  accepted: 'Принято',
  rejected: 'Отклонено',
};

export const STATUS_COLORS: Record<ApplicationStatus, string> = {
  pending: 'bg-amber-100 text-amber-700',
  reviewed: 'bg-blue-100 text-blue-700',
  accepted: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-red-100 text-red-700',
};
