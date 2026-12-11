package com.agustin.keikakuflow.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

public final class UserSettingsDtos {

    private UserSettingsDtos() {
    }

    public record ShortcutBindingDto(
            @NotBlank(message = "La tecla del atajo es obligatoria")
            @Size(max = 30, message = "La tecla del atajo no puede superar los 30 caracteres")
            String key,
            boolean ctrl,
            boolean alt,
            boolean shift,
            boolean meta
    ) {
    }

    public record ShortcutsDto(
            @NotNull(message = "El atajo de búsqueda es obligatorio")
            @Valid
            ShortcutBindingDto search,

            @NotNull(message = "El atajo de nueva nota es obligatorio")
            @Valid
            ShortcutBindingDto newNote,

            @NotNull(message = "El atajo de nuevo sprint es obligatorio")
            @Valid
            ShortcutBindingDto newSprint
    ) {
    }

    public record UserSettingsResponse(
            String themePreference,
            String language,
            ShortcutsDto shortcuts,
            boolean notifyMentions,
            boolean notifyTasks,
            boolean notifyDigest,
            boolean showOnlineStatus,
            boolean publicProfileInSpaces,
            OffsetDateTime updatedAt
    ) {
    }

    public record UserSettingsUpdateRequest(
            @Pattern(regexp = "light|dark|system", message = "El tema debe ser light, dark o system")
            String themePreference,

            @Pattern(regexp = "es|en|ja", message = "El idioma debe ser es, en o ja")
            String language,

            @Valid
            ShortcutsDto shortcuts,

            Boolean notifyMentions,
            Boolean notifyTasks,
            Boolean notifyDigest,
            Boolean showOnlineStatus,
            Boolean publicProfileInSpaces
    ) {
    }

    public record UserPlanResponse(
            String planType,
            String planName,
            String status,
            BigDecimal amount,
            String cardLast4,
            OffsetDateTime nextBillingDate,
            int activeSubscriptionsCount
    ) {
    }
}
