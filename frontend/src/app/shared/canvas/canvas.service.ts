import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

const API_BASE_URL = 'http://localhost:8081/api';

export interface CanvasDto {
  id: number;
  channelId: number;
  title: string;
  diagramData: string;
  lastModifiedById: number | null;
  lastModifiedByUsername: string | null;
  updatedAt: string;
}

/** Servicio HTTP para cargar y guardar pizarras Excalidraw en el backend. */
@Injectable({
  providedIn: 'root',
})
export class CanvasService {
  private readonly http = inject(HttpClient);

  getCanvas(projectId: number, channelId: number): Promise<CanvasDto> {
    const URL = `${API_BASE_URL}/projects/${projectId}/channels/${channelId}/canvas`;
    return firstValueFrom(this.http.get<CanvasDto>(URL));
  }

  saveCanvas(
    projectId: number,
    channelId: number,
    title: string,
    diagramData: string,
  ): Promise<CanvasDto> {
    const URL = `${API_BASE_URL}/projects/${projectId}/channels/${channelId}/canvas`;
    return firstValueFrom(
      this.http.put<CanvasDto>(URL, {
        title,
        diagramData,
      }),
    );
  }
}
