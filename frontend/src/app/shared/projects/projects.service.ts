import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

const PROJECTS_API_URL = 'http://localhost:8081/api/projects';

export interface ProjectSummary {
  id: number;
  name: string;
  description?: string | null;
  iconUrl?: string | null;
  bannerUrl?: string | null;
  planType?: 'FREE' | 'PRO';
  companyId?: number | null;
  companyName?: string | null;
  ownerId?: number;
  ownerUsername?: string;
  membersCount?: number;
  channelsCount?: number;
  myRoleName?: string;
  canManageProject?: boolean;
  canManageChannels?: boolean;
  createdAt?: string;
}

export interface CreateProjectPayload {
  name: string;
  description?: string | null;
}

/** Estado compartido y llamadas HTTP de proyectos para el inicio y el switcher de la navbar. */
@Injectable({
  providedIn: 'root',
})
export class ProjectsService {
  private readonly http = inject(HttpClient);

  readonly projects = signal<ProjectSummary[]>([]);
  readonly activeProjectId = signal<number | null>(null);
  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly activeProject = computed(() => {
    const id = this.activeProjectId();
    if (id === null) {
      return null;
    }
    return this.projects().find((project) => project.id === id) ?? null;
  });

  async loadProjects(): Promise<ProjectSummary[]> {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    try {
      const list = await firstValueFrom(this.http.get<ProjectSummary[]>(PROJECTS_API_URL));
      this.projects.set(list);
      return list;
    } catch {
      this.errorMessage.set('home.projects.loadError');
      return this.projects();
    } finally {
      this.isLoading.set(false);
    }
  }

  async createProject(payload: CreateProjectPayload): Promise<ProjectSummary> {
    const created = await firstValueFrom(
      this.http.post<ProjectSummary & { stats?: { membersCount: number; channelsCount: number } }>(
        PROJECTS_API_URL,
        payload,
      ),
    );

    const summary: ProjectSummary = {
      id: created.id,
      name: created.name,
      description: created.description ?? null,
      iconUrl: created.iconUrl ?? null,
      bannerUrl: created.bannerUrl ?? null,
      planType: created.planType ?? 'FREE',
      companyId: created.companyId ?? null,
      companyName: created.companyName ?? null,
      ownerId: created.ownerId,
      ownerUsername: created.ownerUsername,
      membersCount: created.stats?.membersCount ?? created.membersCount ?? 1,
      channelsCount: created.stats?.channelsCount ?? created.channelsCount ?? 4,
      myRoleName: created.myRoleName,
      canManageProject: created.canManageProject,
      canManageChannels: created.canManageChannels,
      createdAt: created.createdAt,
    };

    this.addProject(summary);
    return summary;
  }

  setProjects(projects: ProjectSummary[]): void {
    this.projects.set(projects);
  }

  setLoading(loading: boolean): void {
    this.isLoading.set(loading);
  }

  selectProject(projectId: number): void {
    this.activeProjectId.set(projectId);
  }

  clearActiveProject(): void {
    this.activeProjectId.set(null);
  }

  addProject(project: ProjectSummary): void {
    this.projects.update((current) => [project, ...current]);
  }
}
