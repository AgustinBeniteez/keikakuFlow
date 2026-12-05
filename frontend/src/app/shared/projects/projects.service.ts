import { Injectable, computed, signal } from '@angular/core';

export interface ProjectSummary {
  id: number;
  name: string;
  iconUrl?: string | null;
  companyName?: string | null;
}

/** Estado compartido de proyectos para navegación rápida y selección activa. */
@Injectable({
  providedIn: 'root',
})
export class ProjectsService {
  readonly projects = signal<ProjectSummary[]>([]);
  readonly activeProjectId = signal<number | null>(null);
  readonly isLoading = signal(false);

  readonly activeProject = computed(() => {
    const id = this.activeProjectId();
    if (id === null) {
      return null;
    }
    return this.projects().find((project) => project.id === id) ?? null;
  });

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
    this.projects.update((current) => [...current, project]);
  }
}
