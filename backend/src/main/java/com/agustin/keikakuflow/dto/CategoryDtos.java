package com.agustin.keikakuflow.dto;

import com.agustin.keikakuflow.entity.Category;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * DTOs de peticiones y respuestas para Categorías de canales dentro de un proyecto.
 */
public final class CategoryDtos {

    private CategoryDtos() {
    }

    public record CategoryCreateRequest(
            @NotBlank(message = "El nombre de la categoría es obligatorio")
            @Size(min = 1, max = 50, message = "El nombre de la categoría debe tener entre 1 y 50 caracteres")
            String name,

            @Min(value = 0, message = "La posición no puede ser negativa")
            Integer position
    ) {
    }

    public record CategoryUpdateRequest(
            @NotBlank(message = "El nombre de la categoría es obligatorio")
            @Size(min = 1, max = 50, message = "El nombre de la categoría debe tener entre 1 y 50 caracteres")
            String name,

            @Min(value = 0, message = "La posición no puede ser negativa")
            Integer position
    ) {
    }

    public record CategoryResponse(
            Long id,
            Long projectId,
            String name,
            Integer position
    ) {
        public static CategoryResponse from(Category category) {
            return new CategoryResponse(
                    category.getId(),
                    category.getProject().getId(),
                    category.getName(),
                    category.getPosition());
        }
    }
}
