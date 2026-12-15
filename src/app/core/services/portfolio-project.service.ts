import { Injectable, inject } from '@angular/core';
import {
  PortfolioProject,
  PortfolioProjectInput,
  PortfolioProjectRow,
} from '../models/portfolio-project.model';
import {
  mapPortfolioProject,
  mapPortfolioProjectInputToRow,
} from '../mappers/portfolio-project.mapper';
import { SupabaseService } from './supabase.service';

@Injectable({ providedIn: 'root' })
export class PortfolioProjectService {
  private readonly supabase = inject(SupabaseService);

  async getAll(): Promise<PortfolioProject[]> {
    const { data, error } = await this.supabase.client
      .from('portfolio_projects')
      .select('*')
      .is('deleted_at', null)
      .order('updated_at', { ascending: false });

    if (error) {
      throw error;
    }

    return (data as PortfolioProjectRow[]).map(mapPortfolioProject);
  }

  async getById(id: string): Promise<PortfolioProject | null> {
    const { data, error } = await this.supabase.client
      .from('portfolio_projects')
      .select('*')
      .eq('id', id)
      .is('deleted_at', null)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data ? mapPortfolioProject(data as PortfolioProjectRow) : null;
  }

  async create(input: PortfolioProjectInput): Promise<PortfolioProject> {
    const row = mapPortfolioProjectInputToRow(input);
    const first = await this.supabase.client.from('portfolio_projects').insert(row).select('*').single();
    const saved = missingPublishedColumn(first.error)
      ? await this.supabase.client
          .from('portfolio_projects')
          .insert(withoutPublished(row))
          .select('*')
          .single()
      : first;

    if (saved.error || !saved.data) {
      throw saved.error ?? new Error('Could not create the project.');
    }

    return mapPortfolioProject(saved.data as PortfolioProjectRow);
  }

  async update(id: string, input: PortfolioProjectInput): Promise<PortfolioProject> {
    const row = mapPortfolioProjectInputToRow(input);
    const write = (payload: ReturnType<typeof mapPortfolioProjectInputToRow> | Omit<ReturnType<typeof mapPortfolioProjectInputToRow>, 'published'>) =>
      this.supabase.client.from('portfolio_projects').update(payload).eq('id', id).is('deleted_at', null).select('*').single();
    const first = await write(row);
    const saved = missingPublishedColumn(first.error) ? await write(withoutPublished(row)) : first;

    if (saved.error || !saved.data) {
      throw saved.error ?? new Error('Could not update the project.');
    }

    return mapPortfolioProject(saved.data as PortfolioProjectRow);
  }

  async softDelete(id: string): Promise<void> {
    const { data, error } = await this.supabase.client
      .from('portfolio_projects')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)
      .is('deleted_at', null)
      .select('id');

    if (error) {
      throw error;
    }

    if (!data?.length) {
      throw new Error('PROJECT_DELETE_FORBIDDEN');
    }
  }
}

function missingPublishedColumn(error: { message?: string } | null): boolean {
  return !!error && /published/i.test(error.message ?? '');
}

function withoutPublished<T extends { published?: boolean }>(row: T): Omit<T, 'published'> {
  const { published, ...legacy } = row;
  void published;
  return legacy;
}
