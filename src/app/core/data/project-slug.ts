import { PROJECT_CURATION } from './project-curation';

/** Stable public slug when a row has no curated slug. Splits CamelCase and strips accents. */
export function slugFromTitle(title: string): string {
  const split = title
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2');
  const base = split
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return base || 'project';
}

/** Curated slug when one exists; otherwise a title slug that does not collide with curation. */
export function publicSlug(row: { id: string; title: string }, curatedSlug?: string): string {
  if (curatedSlug) {
    return curatedSlug;
  }
  const base = slugFromTitle(row.title);
  const taken = Object.entries(PROJECT_CURATION).some(([id, item]) => item.slug === base && id !== row.id);
  if (!taken) {
    return base;
  }
  const suffix = row.id.replace(/-/g, '').slice(-4);
  return `${base}-${suffix}`;
}

export function normalizeSlugKey(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');
}

function editDistance(left: string, right: string): number {
  const a = left.slice(0, 80);
  const b = right.slice(0, 80);
  const prev = new Array<number>(b.length + 1);
  const next = new Array<number>(b.length + 1);
  for (let j = 0; j <= b.length; j += 1) {
    prev[j] = j;
  }
  for (let i = 1; i <= a.length; i += 1) {
    next[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      next[j] = Math.min(next[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j += 1) {
      prev[j] = next[j];
    }
  }
  return prev[b.length];
}

/**
 * Rank public slugs for a misspelled or compacted query.
 * Callers must pass only projects already visible on the public site.
 */
export function suggestProjectSlugs(
  query: string,
  projects: readonly { slug: string; title: string }[],
  limit = 3,
): string[] {
  const needle = normalizeSlugKey(query);
  if (!needle) {
    return [];
  }
  const ranked = projects.map(project => {
    const keys = [normalizeSlugKey(project.slug), normalizeSlugKey(project.title), normalizeSlugKey(slugFromTitle(project.title))];
    let score = Math.min(...keys.map(key => editDistance(needle, key)));
    if (keys.some(key => key === needle)) {
      score = 0;
    } else if (keys.some(key => key.length >= 4 && (key.includes(needle) || needle.includes(key)))) {
      score = Math.min(score, 1);
    }
    return { slug: project.slug, score };
  });
  const seen = new Set<string>();
  return ranked
    .filter(item => item.score <= 2)
    .sort((a, b) => a.score - b.score || a.slug.localeCompare(b.slug))
    .filter(item => {
      if (seen.has(item.slug)) {
        return false;
      }
      seen.add(item.slug);
      return true;
    })
    .slice(0, limit)
    .map(item => item.slug);
}
