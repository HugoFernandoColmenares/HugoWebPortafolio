import { PROJECT_CURATION, ProjectCuration } from './project-curation';
import { publicSlug } from './project-slug';
import type { Language } from '../models/language.model';
import { PortfolioProject } from '../models/portfolio-project.model';
import { PublicProject } from '../models/public-project.model';

const STOCK_HOSTS = /(^|\.)unsplash\.com$|(^|\.)pexels\.com$|(^|\.)pixabay\.com$/i;

/** First sentence-ish summary for rows without curated copy. */
function summarize(text: string): string {
  const first = text.split(/(?<=\.)\s/)[0] ?? text;
  return first.length > 180 ? `${first.slice(0, 177).trimEnd()}…` : first;
}

function remoteCover(url: string): string | null {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && !STOCK_HOSTS.test(parsed.hostname) ? url : null;
  } catch {
    return null;
  }
}

/** Merges a database row with the curation layer, in one language. */
export function toPublicProject(row: PortfolioProject, lang: Language, curation?: ProjectCuration): PublicProject {
  const description = curation?.description?.[lang] ?? curation?.description?.en ?? row.description;
  return {
    id: row.id,
    slug: publicSlug(row, curation?.slug),
    title: curation?.title ?? row.title,
    summary: curation?.summary[lang] || summarize(description),
    description,
    technologies: row.technologies,
    githubUrl: curation?.githubUrl === undefined ? row.githubUrl : curation.githubUrl,
    liveUrl: curation?.liveUrl === undefined ? row.liveUrl : curation.liveUrl,
    contentWarning: curation?.contentWarning ?? false,
    featured: curation ? curation.featured : row.featured,
    rank: curation?.rank ?? 100,
    status: row.status,
    category: row.category,
    cover: curation ? curation.cover : null,
    remoteCover: curation ? null : remoteCover(row.imageUrl),
    caseStudy: curation?.caseStudy ?? null,
    related: curation?.related ?? [],
    gallery: curation?.gallery ?? [],
    updatedAt: row.updatedAt,
  };
}

/** Same visibility rule as the public projects page. Drafts stay off the public index. */
export function isPublicRow(row: PortfolioProject): boolean {
  if (row.published === false) {
    return false;
  }
  return !PROJECT_CURATION[row.id]?.hidden;
}
