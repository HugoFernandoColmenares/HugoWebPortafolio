import { AboutStackGroup, TimelineEntry } from '../models/about.model';

/** CV timeline. Copy keys resolve through the public translation tables. */
export const ABOUT_TIMELINE: TimelineEntry[] = [
  { when: '2024 —', whenKey: 'tl_now', title: 'tl_freelance', org: 'tl_freelance_org' },
  { when: '2022 — 2025', title: 'tl_cic', org: 'tl_cic_org' },
  { when: '', whenKey: 'tl_in_progress', title: 'tl_adso', org: 'tl_sena_org' },
  { when: '2022', title: 'tl_sena', org: 'tl_sena_org' },
  { when: '2019', title: 'tl_social', org: 'tl_social_org' },
];

/** Skills shown on About. Labels are translation keys; items are proper nouns. */
export const ABOUT_STACK: AboutStackGroup[] = [
  { title: 'about_skill_frontend', items: ['Angular 14–22', 'TypeScript', 'RxJS', 'Signals', 'HTML / CSS', 'PrimeNG'] },
  { title: 'about_skill_backend', items: ['C#', 'ASP.NET Core', 'Entity Framework Core', 'NestJS / Node.js', 'Python (FastAPI, Flask)'] },
  { title: 'about_skill_database', items: ['SQL Server', 'PostgreSQL', 'MySQL', 'SQLite', 'Supabase'] },
  { title: 'about_skill_devops', items: ['Git / GitHub', 'GitHub Actions', 'Docker / Compose', 'Linux (Ubuntu Server)', 'Vercel', 'Railway'] },
];
