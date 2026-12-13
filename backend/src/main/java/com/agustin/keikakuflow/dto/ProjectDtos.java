package com.agustin.keikakuflow.dto;

import com.agustin.keikakuflow.dto.ChannelDtos.ChannelResponse;
import com.agustin.keikakuflow.entity.enums.PlanType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.OffsetDateTime;
import java.util.List;

/**
 * DTOs de peticiones y respuestas para el módulo de Proyectos (CU-03, CU-07, CU-10, CU-12).
 */
public final class ProjectDtos {

    private ProjectDtos() {
    }

    public record ProjectCreateRequest(
            @NotBlank(message = "El nombre del proyecto es obligatorio")
            @Size(min = 2, max = 100, message = "El nombre del proyecto debe tener entre 2 y 100 caracteres")
            String name,

            @Size(max = 1000, message = "La descripción del proyecto no puede superar los 1000 caracteres")
            String description,

            @Size(max = 255, message = "La URL del icono no puede superar los 255 caracteres")
            String iconUrl,

            @Size(max = 255, message = "La URL del banner no puede superar los 255 caracteres")
            String bannerUrl
    ) {
    }

    public record ProjectUpdateRequest(
            @NotBlank(message = "El nombre del proyecto es obligatorio")
            @Size(min = 2, max = 100, message = "El nombre del proyecto debe tener entre 2 y 100 caracteres")
            String name,

            @Size(max = 1000, message = "La descripción del proyecto no puede superar los 1000 caracteres")
            String description,

            @Size(max = 255, message = "La URL del icono no puede superar los 255 caracteres")
            String iconUrl,

            @Size(max = 255, message = "La URL del banner no puede superar los 255 caracteres")
            String bannerUrl
    ) {
    }

    public record ProjectSummaryResponse(
            Long id,
            String name,
            String description,
            String iconUrl,
            String bannerUrl,
            PlanType planType,
            Long companyId,
            String companyName,
            Long ownerId,
            String ownerUsername,
            long membersCount,
            long channelsCount,
            String myRoleName,
            boolean canManageProject,
            boolean canManageChannels,
            OffsetDateTime createdAt
    ) {
    }

    public record ProjectStatsResponse(
            long membersCount,
            long channelsCount,
            long notesCount,
            long tasksCount
    ) {
    }

    public record CategoryWithChannelsResponse(
            Long id,
            Long projectId,
            String name,
            Integer position,
            List<ChannelResponse> channels
    ) {
    }

    public record ProjectHubResponse(
            Long id,
            String name,
            String description,
            String iconUrl,
            String bannerUrl,
            PlanType planType,
            Long companyId,
            String companyName,
            Long ownerId,
            String ownerUsername,
            String myRoleName,
            boolean canManageProject,
            boolean canManageChannels,
            boolean canManageRoles,
            boolean canInvite,
            OffsetDateTime createdAt,
            ProjectStatsResponse stats,
            List<CategoryWithChannelsResponse> categories
    ) {
    }
}
