package com.agustin.keikakuflow.dto;

import com.agustin.keikakuflow.entity.Channel;
import com.agustin.keikakuflow.entity.enums.ChannelType;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * DTOs de peticiones y respuestas para Canales temáticos (DOC, CANVAS, TASKS, CHAT).
 */
public final class ChannelDtos {

    private ChannelDtos() {
    }

    public record ChannelCreateRequest(
            @NotNull(message = "La categoría del canal es obligatoria")
            Long categoryId,

            @NotBlank(message = "El nombre del canal es obligatorio")
            @Size(min = 1, max = 50, message = "El nombre del canal debe tener entre 1 y 50 caracteres")
            String name,

            @NotNull(message = "El tipo de canal es obligatorio")
            ChannelType type,

            @Min(value = 0, message = "La posición no puede ser negativa")
            Integer position,

            Boolean isPrivate
    ) {
    }

    public record ChannelUpdateRequest(
            Long categoryId,

            @NotBlank(message = "El nombre del canal es obligatorio")
            @Size(min = 1, max = 50, message = "El nombre del canal debe tener entre 1 y 50 caracteres")
            String name,

            @Min(value = 0, message = "La posición no puede ser negativa")
            Integer position,

            Boolean isPrivate
    ) {
    }

    public record ChannelResponse(
            Long id,
            Long projectId,
            Long categoryId,
            String categoryName,
            String name,
            ChannelType type,
            Integer position,
            boolean isPrivate
    ) {
        public static ChannelResponse from(Channel channel) {
            return new ChannelResponse(
                    channel.getId(),
                    channel.getCategory().getProject().getId(),
                    channel.getCategory().getId(),
                    channel.getCategory().getName(),
                    channel.getName(),
                    channel.getType(),
                    channel.getPosition(),
                    Boolean.TRUE.equals(channel.getIsPrivate()));
        }
    }
}
