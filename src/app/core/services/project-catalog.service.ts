import { Injectable, computed, inject, signal } from '@angular/core';
import { PROJECT_CURATION } from '../data/project-curation';
import { isPublicRow, toPublicProject } from '../data/public-catalog';
import { publicSlug } from '../data/project-slug';
import { PortfolioProject } from '../models/portfolio-project.model';
import { PublicProject } from '../models/public-project.model';
import { PortfolioProjectService } from './portfolio-project.service';
import { TranslationService } from './translation.service';

export { isPublicRow, toPublicProject };

/**
 * Loads projects once per session and exposes them in the current language,
 * merged with the public curation layer. Hidden rows are filtered out.
 */
@Injectable({ providedIn: 'root' })
export class ProjectCatalogService {
  private readonly api = inject(PortfolioProjectService);
  private readonly ts = inject(TranslationService);

  private readonly rows = signal<PortfolioProject[]>([]);
  private pending: Promise<void> | null = null;

  readonly loading = signal(false);
  readonly error = signal(false);

  readonly projects = computed<PublicProject[]>(() => {
    const lang = this.ts.currentLang();
    return this.rows()
      .filter(row => isPublicRow(row))
      .map(row => toPublicProject(row, lang, PROJECT_CURATION[row.id]));
  });

  readonly featured = computed(() =>
    this.projects()
      .filter(project => project.featured)
      .sort((a, b) => a.rank - b.rank),
  );

  load(): Promise<void> {
    if (this.rows().length) {
      return Promise.resolve();
    }
    if (!this.pending) {
      this.loading.set(true);
      this.error.set(false);
      this.pending = this.api
        .getAll()
        .then(rows => this.rows.set(rows))
        .catch(() => {
          this.error.set(true);
          this.pending = null;
        })
        .finally(() => this.loading.set(false));
    }
    return this.pending ?? Promise.resolve();
  }

  /** Accepts the row UUID, a curated slug, or a slug generated from the title. */
  idFor(idOrSlug: string): string {
    const curated = Object.entries(PROJECT_CURATION).find(([, item]) => item.slug === idOrSlug);
    if (curated) {
      return curated[0];
    }
    const generated = this.rows().find(row => isPublicRow(row) && publicSlug(row, PROJECT_CURATION[row.id]?.slug) === idOrSlug);
    return generated ? generated.id : idOrSlug;
  }

  isHidden(id: string): boolean {
    return Boolean(PROJECT_CURATION[id]?.hidden);
  }

  localize(row: PortfolioProject): PublicProject {
    return toPublicProject(row, this.ts.currentLang(), PROJECT_CURATION[row.id]);
  }
}
