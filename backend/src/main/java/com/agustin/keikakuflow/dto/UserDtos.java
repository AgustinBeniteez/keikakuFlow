package com.agustin.keikakuflow.dto;

import com.agustin.keikakuflow.entity.User;
import com.agustin.keikakuflow.entity.enums.SystemRole;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.OffsetDateTime;

public final class UserDtos {

    private UserDtos() {
    }

    public record UserResponse(
            Long id,
            String username,
            String email,
            String displayName,
            String bio,
            String avatarUrl,
            SystemRole systemRole,
            OffsetDateTime createdAt
    ) {
        public static UserResponse from(User user) {
            return new UserResponse(
                    user.getId(),
                    user.getUsername(),
                    user.getEmail(),
                    user.getDisplayName(),
                    user.getBio(),
                    user.getAvatarUrl(),
                    user.getSystemRole(),
                    user.getCreatedAt()
            );
        }
    }

    public record UserCreateRequest(
            @NotBlank(message = "El nombre de usuario es obligatorio")
            @Size(min = 3, max = 50, message = "El nombre de usuario debe tener entre 3 y 50 caracteres")
            String username,

            @NotBlank(message = "El email es obligatorio")
            @Email(message = "Debe proporcionar un email válido")
            @Size(max = 120, message = "El email no puede superar los 120 caracteres")
            String email,

            @NotBlank(message = "La contraseña es obligatoria")
            @Size(min = 8, max = 120, message = "La contraseña debe tener al menos 8 caracteres")
            String password,

            @Size(max = 255, message = "La URL del avatar no puede superar los 255 caracteres")
            String avatarUrl,

            SystemRole systemRole
    ) {
    }

    public record UserUpdateRequest(
            @NotBlank(message = "El nombre de usuario es obligatorio")
            @Size(min = 3, max = 50, message = "El nombre de usuario debe tener entre 3 y 50 caracteres")
            String username,

            @NotBlank(message = "El email es obligatorio")
            @Email(message = "Debe proporcionar un email válido")
            @Size(max = 120, message = "El email no puede superar los 120 caracteres")
            String email,

            @Size(max = 255, message = "La URL del avatar no puede superar los 255 caracteres")
            String avatarUrl,

            SystemRole systemRole,

            @Size(min = 8, max = 120, message = "La contraseña debe tener al menos 8 caracteres")
            String password
    ) {
    }
}
