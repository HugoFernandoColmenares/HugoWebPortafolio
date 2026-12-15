import { ABOUT_STACK, ABOUT_TIMELINE } from '../src/app/core/data/about-profile';
import { SITE } from '../src/app/core/config/site';
import { PUBLIC_COPY_EN, PUBLIC_COPY_ES, type PublicCopyKey } from '../src/app/core/i18n/public-copy';
import type { Language } from '../src/app/core/models/language.model';
import type { PublicProject } from '../src/app/core/models/public-project.model';

const COPY = { en: PUBLIC_COPY_EN, es: PUBLIC_COPY_ES } as const;

export function copy(language: Language, key: PublicCopyKey): string {
  return COPY[language][key];
}

export function siteOrigin(): string {
  return SITE.url.replace(/\/$/, '');
}

export function projectHref(slug: string): string {
  return `${siteOrigin()}/#/projects/${slug}`;
}

export interface ProjectCard {
  slug: string;
  title: string;
  summary: string;
  category: PublicProject['category'];
  status: PublicProject['status'];
  featured: boolean;
  content_warning: boolean;
  technologies: string[];
  live_url: string | null;
  href: string;
}

export interface ProjectDetail extends ProjectCard {
  description: string;
  github_url: string | null;
  live_url: string | null;
  cover_url: string | null;
  case_study: {
    context: string;
    built: string[];
    decisions: string[];
    status: string;
  } | null;
  related: { label: string; url: string }[];
  gallery: { alt: string; image_url: string }[];
}

function localized(value: { en: string; es: string } | undefined, language: Language): string {
  if (!value) {
    return '';
  }
  return value[language] || value.en;
}

function localizedList(value: { en: string[]; es: string[] } | undefined, language: Language): string[] {
  if (!value) {
    return [];
  }
  const list = value[language]?.length ? value[language] : value.en;
  return list ?? [];
}

export function toCard(project: PublicProject): ProjectCard {
  return {
    slug: project.slug,
    title: project.title,
    summary: project.summary,
    category: project.category,
    status: project.status,
    featured: project.featured,
    content_warning: project.contentWarning,
    technologies: Array.isArray(project.technologies) ? project.technologies : [],
    live_url: project.liveUrl,
    href: projectHref(project.slug),
  };
}

function coverUrl(project: PublicProject): string | null {
  if (project.cover) {
    return `${siteOrigin()}${project.cover}-800.webp`;
  }
  return project.remoteCover;
}

export function toDetail(project: PublicProject, language: Language): ProjectDetail {
  const study = project.caseStudy;
  return {
    ...toCard(project),
    description: project.description,
    github_url: project.githubUrl,
    live_url: project.liveUrl,
    cover_url: coverUrl(project),
    case_study: study
      ? {
          context: localized(study.context, language),
          built: localizedList(study.built, language),
          decisions: localizedList(study.decisions, language),
          status: localized(study.status, language),
        }
      : null,
    related: project.related,
    gallery: project.gallery.map(image => ({
      alt: localized(image.alt, language),
      image_url: `${siteOrigin()}${image.src}-800.webp`,
    })),
  };
}

export function sortProjects(projects: PublicProject[]): PublicProject[] {
  return [...projects].sort((a, b) => {
    if (a.featured !== b.featured) {
      return a.featured ? -1 : 1;
    }
    if (a.rank !== b.rank) {
      return a.rank - b.rank;
    }
    return a.title.localeCompare(b.title);
  });
}

export function matchesQuery(project: PublicProject, query: string): boolean {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) {
    return true;
  }
  const haystack = [project.title, project.summary, project.description, project.slug, project.category, ...project.technologies]
    .join(' ')
    .toLowerCase();
  return words.every(word => haystack.includes(word));
}

/** Case-insensitive substring match against the technology labels only. */
export function matchesTechnology(project: PublicProject, technology: string | undefined): boolean {
  const needle = technology?.trim().toLowerCase();
  if (!needle) {
    return true;
  }
  return (project.technologies ?? []).some(tech => tech.toLowerCase().includes(needle));
}

export function overviewText(language: Language): string {
  const services = [
    copy(language, 'service_web_title'),
    copy(language, 'service_api_title'),
    copy(language, 'service_data_title'),
  ];
  return [
    `${SITE.fullName} — ${copy(language, 'about_lead')}`,
    copy(language, 'availability_status'),
    `Services: ${services.join('; ')}`,
    `Email: ${SITE.email}`,
    `Site: ${siteOrigin()}/#/home`,
  ].join('\n');
}

export function searchText(cards: ProjectCard[], total: number, offset: number): string {
  const lines = cards.map(card => {
    const flags = [
      card.featured ? 'featured' : '',
      card.category,
      card.status,
      card.content_warning ? '18+' : '',
    ].filter(Boolean).join(', ');
    const live = card.live_url ? `\n  Live: ${card.live_url}` : '';
    return `- ${card.slug} — ${card.title} (${flags})\n  ${card.summary}${live}\n  ${card.href}`;
  });
  const next = offset + cards.length < total ? ` Next offset: ${offset + cards.length}.` : '';
  return `${cards.length} of ${total} public projects (offset ${offset}).${next}\n${lines.join('\n')}`;
}

export function detailText(project: ProjectDetail): string {
  const links = [project.github_url && `Code: ${project.github_url}`, project.live_url && `Live: ${project.live_url}`]
    .filter(Boolean)
    .join('\n');
  const study = project.case_study
    ? `\nContext: ${project.case_study.context}\nBuilt: ${project.case_study.built.join(' ')}`
    : '';
  const warning = project.content_warning ? '\nContent warning: adult (18+) material.' : '';
  return `${project.title} (${project.slug})\n${project.summary}\n${project.href}\n${links}${warning}${study}`;
}
