package com.agustin.keikakuflow.dto;

import com.agustin.keikakuflow.dto.UserDtos.UserResponse;
import com.agustin.keikakuflow.entity.User;
import com.agustin.keikakuflow.entity.enums.SystemRole;
import com.agustin.keikakuflow.exception.ValidacionNegocioException;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.OffsetDateTime;

public final class AuthDtos {

    private AuthDtos() {
    }

    public record RegistroRequest(
            @NotBlank(message = "El nombre de usuario es obligatorio")
            @Size(min = 3, max = 50, message = "El nombre de usuario debe tener entre 3 y 50 caracteres")
            String username,

            @NotBlank(message = "El email es obligatorio")
            @Email(message = "Debe proporcionar un email válido")
            @Size(max = 120, message = "El email no puede superar los 120 caracteres")
            String email,

            @NotBlank(message = "La contraseña es obligatoria")
            @Size(min = 8, max = 120, message = "La contraseña debe tener al menos 8 caracteres")
            String password
    ) {
    }

    public record LoginRequest(
            String email,
            String username,
            String identificador,

            @NotBlank(message = "La contraseña es obligatoria")
            String password
    ) {
        public String resolverIdentificador() {
            if (identificador != null && !identificador.isBlank()) {
                return identificador.trim();
            }
            if (email != null && !email.isBlank()) {
                return email.trim();
            }
            if (username != null && !username.isBlank()) {
                return username.trim();
            }
            throw new ValidacionNegocioException(
                    "apiErrors.auth.identifierRequired",
                    "Debe indicar su email o nombre de usuario");
        }
    }

    public record PerfilUpdateRequest(
            @NotBlank(message = "El nombre de usuario es obligatorio")
            @Size(min = 3, max = 50, message = "El nombre de usuario debe tener entre 3 y 50 caracteres")
            String username,

            @Email(message = "Debe proporcionar un email válido")
            @Size(max = 120, message = "El email no puede superar los 120 caracteres")
            String email,

            @Size(max = 80, message = "El nombre visible no puede superar los 80 caracteres")
            String displayName,

            @Size(max = 500, message = "La descripción no puede superar los 500 caracteres")
            String bio,

            @Size(max = 255, message = "La URL del avatar no puede superar los 255 caracteres")
            String avatarUrl
    ) {
    }

    public record ChangePasswordRequest(
            @NotBlank(message = "La contraseña actual es obligatoria")
            String currentPassword,

            @NotBlank(message = "La nueva contraseña es obligatoria")
            @Size(min = 8, max = 120, message = "La nueva contraseña debe tener al menos 8 caracteres")
            String newPassword
    ) {
    }

    public record LoginResponse(
            String mensaje,
            Long id,
            String username,
            String email,
            String displayName,
            String bio,
            String avatarUrl,
            SystemRole systemRole,
            OffsetDateTime createdAt,
            String token
    ) {
        public static LoginResponse from(String mensaje, User user, String token) {
            return new LoginResponse(
                    mensaje,
                    user.getId(),
                    user.getUsername(),
                    user.getEmail(),
                    user.getDisplayName(),
                    user.getBio(),
                    user.getAvatarUrl(),
                    user.getSystemRole(),
                    user.getCreatedAt(),
                    token
            );
        }
    }

    public record AuthResponse(
            String mensaje,
            UserResponse usuario,
            String token
    ) {
        public static AuthResponse from(String mensaje, User user, String token) {
            return new AuthResponse(mensaje, UserResponse.from(user), token);
        }
    }
}
