package com.agustin.keikakuflow.service;

import com.agustin.keikakuflow.dto.UserSettingsDtos.*;
import com.agustin.keikakuflow.entity.Subscription;
import com.agustin.keikakuflow.entity.User;
import com.agustin.keikakuflow.entity.UserSettings;
import com.agustin.keikakuflow.entity.enums.PlanType;
import com.agustin.keikakuflow.entity.enums.SubscriptionStatus;
import com.agustin.keikakuflow.exception.RecursoNoEncontradoException;
import com.agustin.keikakuflow.exception.ValidacionNegocioException;
import com.agustin.keikakuflow.repository.SubscriptionRepository;
import com.agustin.keikakuflow.repository.UserRepository;
import com.agustin.keikakuflow.repository.UserSettingsRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

/**
 * Servicio para persistir y consultar ajustes de usuario (tema, idioma, atajos, notificaciones y privacidad).
 */
@Service
@Transactional
public class UserSettingsService {

    private final UserSettingsRepository userSettingsRepository;
    private final UserRepository userRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final ObjectMapper objectMapper;

    public UserSettingsService(
            UserSettingsRepository userSettingsRepository,
            UserRepository userRepository,
            SubscriptionRepository subscriptionRepository,
            ObjectMapper objectMapper) {
        this.userSettingsRepository = userSettingsRepository;
        this.userRepository = userRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.objectMapper = objectMapper;
    }

    public UserSettings asegurarAjustesPorDefecto(User usuario) {
        Optional<UserSettings> existente = userSettingsRepository.findByUserId(usuario.getId());
        if (existente.isPresent()) {
            return existente.get();
        }
        UserSettings nuevos = UserSettings.builder()
                .user(usuario)
                .build();
        return userSettingsRepository.save(nuevos);
    }

    public UserSettingsResponse obtenerPorUsuarioId(Long userId) {
        UserSettings settings = obtenerOCrearEntidad(userId);
        return toResponse(settings);
    }

    public UserSettingsResponse actualizar(Long userId, UserSettingsUpdateRequest datos) {
        UserSettings settings = obtenerOCrearEntidad(userId);

        if (datos.themePreference() != null) {
            settings.setThemePreference(datos.themePreference().trim().toLowerCase());
        }
        if (datos.language() != null) {
            settings.setLanguage(datos.language().trim().toLowerCase());
        }
        if (datos.shortcuts() != null) {
            ShortcutsDto normalizados = normalizarAtajos(datos.shortcuts());
            settings.setShortcutsJson(serializarAtajos(normalizados));
        }
        if (datos.notifyMentions() != null) {
            settings.setNotifyMentions(datos.notifyMentions());
        }
        if (datos.notifyTasks() != null) {
            settings.setNotifyTasks(datos.notifyTasks());
        }
        if (datos.notifyDigest() != null) {
            settings.setNotifyDigest(datos.notifyDigest());
        }
        if (datos.showOnlineStatus() != null) {
            settings.setShowOnlineStatus(datos.showOnlineStatus());
        }
        if (datos.publicProfileInSpaces() != null) {
            settings.setPublicProfileInSpaces(datos.publicProfileInSpaces());
        }

        return toResponse(userSettingsRepository.save(settings));
    }

    @Transactional(readOnly = true)
    public UserPlanResponse obtenerPlanUsuario(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new RecursoNoEncontradoException(
                    "apiErrors.user.notFound",
                    "Usuario no encontrado con id: " + userId);
        }

        List<Subscription> activas = subscriptionRepository.findByUserIdAndStatusOrderByStartDateDesc(
                userId,
                SubscriptionStatus.ACTIVE
        );
        if (!activas.isEmpty()) {
            Subscription principal = activas.get(0);
            return new UserPlanResponse(
                    PlanType.PRO.name(),
                    principal.getPlanName(),
                    principal.getStatus().name(),
                    principal.getAmount(),
                    principal.getCardLast4(),
                    principal.getNextBillingDate(),
                    activas.size()
            );
        }

        List<Subscription> historial = subscriptionRepository.findByUserIdOrderByStartDateDesc(userId);
        if (!historial.isEmpty()) {
            Subscription ultima = historial.get(0);
            return new UserPlanResponse(
                    PlanType.FREE.name(),
                    PlanType.FREE.name(),
                    ultima.getStatus().name(),
                    ultima.getAmount(),
                    ultima.getCardLast4(),
                    ultima.getNextBillingDate(),
                    0
            );
        }

        return new UserPlanResponse(
                PlanType.FREE.name(),
                PlanType.FREE.name(),
                "ACTIVE",
                null,
                null,
                null,
                0
        );
    }

    public void eliminarPorUsuarioId(Long userId) {
        Optional<UserSettings> existente = userSettingsRepository.findByUserId(userId);
        if (existente.isPresent()) {
            userSettingsRepository.delete(existente.get());
        }
    }

    private UserSettings obtenerOCrearEntidad(Long userId) {
        Optional<UserSettings> existente = userSettingsRepository.findByUserId(userId);
        if (existente.isPresent()) {
            return existente.get();
        }
        Optional<User> user = userRepository.findById(userId);
        if (user.isEmpty()) {
            throw new RecursoNoEncontradoException(
                    "apiErrors.user.notFound",
                    "Usuario no encontrado con id: " + userId);
        }
        return asegurarAjustesPorDefecto(user.get());
    }

    private UserSettingsResponse toResponse(UserSettings settings) {
        return new UserSettingsResponse(
                settings.getThemePreference(),
                settings.getLanguage(),
                deserializarAtajos(settings.getShortcutsJson()),
                Boolean.TRUE.equals(settings.getNotifyMentions()),
                Boolean.TRUE.equals(settings.getNotifyTasks()),
                Boolean.TRUE.equals(settings.getNotifyDigest()),
                Boolean.TRUE.equals(settings.getShowOnlineStatus()),
                Boolean.TRUE.equals(settings.getPublicProfileInSpaces()),
                settings.getUpdatedAt()
        );
    }

    private ShortcutsDto normalizarAtajos(ShortcutsDto shortcuts) {
        return new ShortcutsDto(
                normalizarBinding(shortcuts.search()),
                normalizarBinding(shortcuts.newNote()),
                normalizarBinding(shortcuts.newSprint())
        );
    }

    private ShortcutBindingDto normalizarBinding(ShortcutBindingDto binding) {
        if (binding == null || binding.key() == null || binding.key().trim().isEmpty()) {
            throw new ValidacionNegocioException(
                    "apiErrors.settings.invalidShortcutKey",
                    "Cada atajo debe tener una tecla válida");
        }
        return new ShortcutBindingDto(
                binding.key().trim().toLowerCase(),
                binding.ctrl(),
                binding.alt(),
                binding.shift(),
                binding.meta()
        );
    }

    private String serializarAtajos(ShortcutsDto shortcuts) {
        try {
            return objectMapper.writeValueAsString(shortcuts);
        } catch (JsonProcessingException ex) {
            throw new ValidacionNegocioException(
                    "apiErrors.settings.shortcutsSaveError",
                    "No se pudieron guardar los atajos de teclado");
        }
    }

    private ShortcutsDto deserializarAtajos(String json) {
        if (json != null && !json.isBlank()) {
            try {
                return objectMapper.readValue(json, ShortcutsDto.class);
            } catch (JsonProcessingException ignored) {
                // Si el JSON guardado estuviera corrupto, devolvemos los valores por defecto.
            }
        }
        return atajosPorDefecto();
    }

    private ShortcutsDto atajosPorDefecto() {
        return new ShortcutsDto(
                new ShortcutBindingDto("k", true, false, false, false),
                new ShortcutBindingDto("n", true, true, false, false),
                new ShortcutBindingDto("n", true, false, false, false)
        );
    }
}
