import { Injectable, computed, signal } from '@angular/core';

export interface ProjectSummary {
  id: number;
  name: string;
  description?: string | null;
  iconUrl?: string | null;
  companyName?: string | null;
}

const DEMO_PROJECTS: ProjectSummary[] = [
  {
    id: 1,
    name: 'KeikakuFlow',
    description: 'Espacio principal de planificación, notas y pizarras.',
  },
  {
    id: 2,
    name: 'Portfolio',
    description: 'Diseño y maquetación del portfolio personal.',
  },
];

/** Estado local básico de proyectos para maquetar la estructura de /app y /app/projects/:projectId. */
@Injectable({
  providedIn: 'root',
})
export class ProjectsService {
  readonly projects = signal<ProjectSummary[]>(DEMO_PROJECTS);
  readonly activeProjectId = signal<number | null>(null);
  readonly isLoading = signal(false);

  readonly activeProject = computed(() => {
    const ID = this.activeProjectId();
    if (ID === null) {
      return null;
    }
    return this.projects().find((project) => project.id === ID) ?? null;
  });

  selectProject(projectId: number): void {
    this.activeProjectId.set(projectId);
  }

  clearActiveProject(): void {
    this.activeProjectId.set(null);
  }
}
