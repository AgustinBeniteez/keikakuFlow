package com.agustin.keikakuflow.service;

import com.agustin.keikakuflow.dto.AuthDtos.*;
import com.agustin.keikakuflow.dto.UserDtos.*;
import com.agustin.keikakuflow.entity.User;
import com.agustin.keikakuflow.entity.enums.SystemRole;
import com.agustin.keikakuflow.exception.AutenticacionException;
import com.agustin.keikakuflow.exception.ConflictoException;
import com.agustin.keikakuflow.exception.RecursoNoEncontradoException;
import com.agustin.keikakuflow.exception.ValidacionNegocioException;
import com.agustin.keikakuflow.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.Optional;

/**
 * Servicio para gestión de usuarios, registro, perfil y autenticación con BCrypt.
 */
@Service
@Transactional
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final UserSettingsService userSettingsService;

    public UserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            UserSettingsService userSettingsService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.userSettingsService = userSettingsService;
    }

    public User registrar(RegistroRequest datos) {
        String usernameLimpio = limpiarUsername(datos.username());
        String emailLimpio = datos.email().trim().toLowerCase();

        validarUnicidadUsuario(usernameLimpio, emailLimpio, null);

        User usuario = User.builder()
                .username(usernameLimpio)
                .email(emailLimpio)
                .passwordHash(passwordEncoder.encode(datos.password()))
                .systemRole(SystemRole.ROLE_USER)
                .build();
        User guardado = userRepository.save(usuario);
        userSettingsService.asegurarAjustesPorDefecto(guardado);
        return guardado;
    }

    @Transactional(readOnly = true)
    public User autenticar(String identificador, String password) {
        String idLimpio = identificador.trim();
        Optional<User> usuario = idLimpio.contains("@")
                ? userRepository.findByEmailIgnoreCase(idLimpio)
                : userRepository.findByUsernameIgnoreCase(limpiarUsername(idLimpio));

        if (usuario.isEmpty() || !passwordEncoder.matches(password, usuario.get().getPasswordHash())) {
            throw new AutenticacionException("apiErrors.auth.invalidCredentials", "Credenciales incorrectas");
        }
        return usuario.get();
    }

    @Transactional(readOnly = true)
    public Page<UserResponse> listar(String username, String email, SystemRole systemRole, Pageable pageable) {
        String usernameFiltro = PaginacionHelper.normalizarFiltro(username);
        String emailFiltro = PaginacionHelper.normalizarFiltro(email);

        Page<User> page;
        if (usernameFiltro != null) {
            page = userRepository.findByUsernameContainingIgnoreCase(usernameFiltro, pageable);
        } else if (emailFiltro != null) {
            page = userRepository.findByEmailContainingIgnoreCase(emailFiltro, pageable);
        } else if (systemRole != null) {
            page = userRepository.findBySystemRole(systemRole, pageable);
        } else {
            page = userRepository.findAll(pageable);
        }
        return page.map(UserResponse::from);
    }

    @Transactional(readOnly = true)
    public UserResponse obtenerPorId(Long id) {
        return UserResponse.from(buscarEntidadPorId(id));
    }

    @Transactional(readOnly = true)
    public UserResponse obtenerPorUsername(String username) {
        Optional<User> user = userRepository.findByUsernameIgnoreCase(limpiarUsername(username));
        if (user.isEmpty()) {
            throw new RecursoNoEncontradoException(
                    "apiErrors.user.notFound",
                    "Usuario no encontrado con username: " + username,
                    Map.of("username", username));
        }
        return UserResponse.from(user.get());
    }

    public UserResponse crear(UserCreateRequest datos) {
        String usernameLimpio = limpiarUsername(datos.username());
        String emailLimpio = datos.email().trim().toLowerCase();

        validarUnicidadUsuario(usernameLimpio, emailLimpio, null);

        User usuario = User.builder()
                .username(usernameLimpio)
                .email(emailLimpio)
                .passwordHash(passwordEncoder.encode(datos.password()))
                .avatarUrl(PaginacionHelper.normalizarFiltro(datos.avatarUrl()))
                .systemRole(datos.systemRole() != null ? datos.systemRole() : SystemRole.ROLE_USER)
                .build();
        User guardado = userRepository.save(usuario);
        userSettingsService.asegurarAjustesPorDefecto(guardado);
        return UserResponse.from(guardado);
    }

    public UserResponse actualizar(Long id, UserUpdateRequest datos) {
        User existente = buscarEntidadPorId(id);
        String usernameLimpio = limpiarUsername(datos.username());
        String emailLimpio = datos.email().trim().toLowerCase();

        validarUnicidadUsuario(usernameLimpio, emailLimpio, existente);

        existente.setUsername(usernameLimpio);
        existente.setEmail(emailLimpio);
        if (datos.avatarUrl() != null) {
            existente.setAvatarUrl(PaginacionHelper.normalizarFiltro(datos.avatarUrl()));
        }
        if (datos.systemRole() != null) {
            existente.setSystemRole(datos.systemRole());
        }
        if (datos.password() != null && !datos.password().isBlank()) {
            existente.setPasswordHash(passwordEncoder.encode(datos.password()));
        }
        return UserResponse.from(userRepository.save(existente));
    }

    public UserResponse actualizarPerfil(Long id, PerfilUpdateRequest datos) {
        return UserResponse.from(actualizarPerfilUsuario(id, datos));
    }

    public User actualizarPerfilUsuario(Long id, PerfilUpdateRequest datos) {
        User existente = buscarEntidadPorId(id);
        String usernameLimpio = limpiarUsername(datos.username());
        String emailLimpio = (datos.email() != null && !datos.email().isBlank())
                ? datos.email().trim().toLowerCase()
                : existente.getEmail();

        validarUnicidadUsuario(usernameLimpio, emailLimpio, existente);

        existente.setUsername(usernameLimpio);
        existente.setEmail(emailLimpio);
        if (datos.displayName() != null) {
            existente.setDisplayName(normalizarTextoOpcional(datos.displayName()));
        }
        if (datos.bio() != null) {
            existente.setBio(normalizarTextoOpcional(datos.bio()));
        }
        if (datos.avatarUrl() != null) {
            existente.setAvatarUrl(normalizarTextoOpcional(datos.avatarUrl()));
        }
        return userRepository.save(existente);
    }

    public void cambiarPassword(Long id, ChangePasswordRequest datos) {
        User existente = buscarEntidadPorId(id);
        if (!passwordEncoder.matches(datos.currentPassword(), existente.getPasswordHash())) {
            throw new ValidacionNegocioException(
                    "apiErrors.auth.currentPasswordIncorrect",
                    "La contraseña actual es incorrecta");
        }
        existente.setPasswordHash(passwordEncoder.encode(datos.newPassword()));
        userRepository.save(existente);
    }

    public void eliminar(Long id) {
        User usuario = buscarEntidadPorId(id);
        userSettingsService.eliminarPorUsuarioId(id);
        userRepository.delete(usuario);
    }

    private String normalizarTextoOpcional(String valor) {
        String trimmed = valor.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private User buscarEntidadPorId(Long id) {
        Optional<User> user = userRepository.findById(id);
        if (user.isEmpty()) {
            throw new RecursoNoEncontradoException(
                    "apiErrors.user.notFound",
                    "Usuario no encontrado con id: " + id);
        }
        return user.get();
    }

    private void validarUnicidadUsuario(String username, String email, User existente) {
        if ((existente == null || !existente.getUsername().equalsIgnoreCase(username))
                && userRepository.existsByUsernameIgnoreCase(username)) {
            throw new ConflictoException(
                    "apiErrors.user.usernameAlreadyExists",
                    "Ya existe un usuario con el nombre de usuario: " + username,
                    Map.of("username", username));
        }
        if ((existente == null || !existente.getEmail().equalsIgnoreCase(email))
                && userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictoException(
                    "apiErrors.user.emailAlreadyExists",
                    "Ya existe un usuario registrado con el email: " + email,
                    Map.of("email", email));
        }
    }

    public static String limpiarUsername(String username) {
        String limpio = username.trim();
        return limpio.startsWith("@") ? limpio.substring(1).trim() : limpio;
    }
}
