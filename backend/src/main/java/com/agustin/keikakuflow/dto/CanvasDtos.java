package com.agustin.keikakuflow.dto;

import com.agustin.keikakuflow.entity.Canvas;
import com.agustin.keikakuflow.entity.User;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.OffsetDateTime;

/**
 * DTOs de peticiones y respuestas para el módulo de Pizarras Excalidraw
 */
public final class CanvasDtos {

    private CanvasDtos() {
    }

    public record CanvasUpdateRequest(
            @Size(min = 1, max = 150, message = "El título del lienzo debe tener entre 1 y 150 caracteres")
            String title,

            @NotBlank(message = "Los datos del diagrama son obligatorios")
            String diagramData
    ) {
    }

    public record CanvasResponse(
            Long id,
            Long channelId,
            String title,
            String diagramData,
            Long lastModifiedById,
            String lastModifiedByUsername,
            OffsetDateTime updatedAt
    ) {
        public static CanvasResponse from(Canvas canvas) {
            Long modifiedById = null;
            String modifiedByUsername = null;
            User editor = canvas.getLastModifiedBy();
            if (editor != null) {
                modifiedById = editor.getId();
                modifiedByUsername = editor.getUsername();
            }

            return new CanvasResponse(
                    canvas.getId(),
                    canvas.getChannel().getId(),
                    canvas.getTitle(),
                    canvas.getDiagramData(),
                    modifiedById,
                    modifiedByUsername,
                    canvas.getUpdatedAt()
            );
        }
    }
}
