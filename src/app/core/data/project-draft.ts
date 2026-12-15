import { ProjectCategory } from '../models/portfolio-project.model';

const CATEGORIES: readonly ProjectCategory[] = [
  'web-frontend',
  'web-backend',
  'web-fullstack',
  'mobile',
  'desktop',
  'other',
];

export interface DraftProjectInput {
  title: string;
  description: string;
  imageUrl: string;
  technologies: string[];
  githubUrl?: string | null;
  liveUrl?: string | null;
  category: ProjectCategory;
}

export interface UnpublishedDraftRow {
  title: string;
  description: string;
  image_url: string;
  technologies: string[];
  github_url: string | null;
  live_url: string | null;
  featured: false;
  status: 'planned';
  published: false;
  category: ProjectCategory;
}

function httpsUrl(value: string, label: string): string {
  const trimmed = value.trim();
  if (!/^https:\/\/\S+$/i.test(trimmed)) {
    throw new Error(`${label} must be an https URL. Example: { "image_url": "https://example.com/cover.webp" }.`);
  }
  return trimmed;
}

function optionalHttps(value: string | null | undefined, label: string): string | null {
  if (!value?.trim()) {
    return null;
  }
  return httpsUrl(value, label);
}

/**
 * Row inserted by the MCP draft tool.
 * Featured, status and published are fixed here so a caller cannot publish.
 */
export function buildUnpublishedDraft(input: DraftProjectInput): UnpublishedDraftRow {
  const title = input.title.trim();
  const description = input.description.trim();
  if (title.length < 3 || title.length > 140) {
    throw new Error('title must be 3 to 140 characters.');
  }
  if (description.length < 10 || description.length > 4000) {
    throw new Error('description must be 10 to 4000 characters.');
  }
  if (!CATEGORIES.includes(input.category)) {
    throw new Error(`category must be one of: ${CATEGORIES.join(', ')}.`);
  }
  const technologies = input.technologies.map(item => item.trim()).filter(Boolean);
  if (technologies.length < 1 || technologies.length > 12 || technologies.some(item => item.length > 40)) {
    throw new Error('technologies needs 1 to 12 labels, each up to 40 characters. Example: ["Angular", "TypeScript"].');
  }
  return {
    title,
    description,
    image_url: httpsUrl(input.imageUrl, 'image_url'),
    technologies,
    github_url: optionalHttps(input.githubUrl, 'github_url'),
    live_url: optionalHttps(input.liveUrl, 'live_url'),
    featured: false,
    status: 'planned',
    published: false,
    category: input.category,
  };
}
