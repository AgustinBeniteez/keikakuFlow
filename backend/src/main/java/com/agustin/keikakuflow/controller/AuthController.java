package com.agustin.keikakuflow.controller;

import com.agustin.keikakuflow.dto.AuthDtos.*;
import com.agustin.keikakuflow.dto.UserDtos.UserResponse;
import com.agustin.keikakuflow.dto.UserSettingsDtos.*;
import com.agustin.keikakuflow.entity.User;
import com.agustin.keikakuflow.service.JwtService;
import com.agustin.keikakuflow.service.UserService;
import com.agustin.keikakuflow.service.UserSettingsService;
import io.jsonwebtoken.Claims;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Controlador de autenticación JWT: registro, login, perfil, admin, renovación y borrado de tokens.
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;
    private final UserSettingsService userSettingsService;
    private final JwtService jwtService;

    public AuthController(
            UserService userService,
            UserSettingsService userSettingsService,
            JwtService jwtService) {
        this.userService = userService;
        this.userSettingsService = userSettingsService;
        this.jwtService = jwtService;
    }

    @PostMapping("/registro")
    public ResponseEntity<AuthResponse> registrar(@Valid @RequestBody RegistroRequest datos) {
        User usuario = userService.registrar(datos);
        String token = jwtService.generarToken(usuario);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(AuthResponse.from("Usuario registrado correctamente", usuario, token));
    }

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest credenciales) {
        User usuario = userService.autenticar(credenciales.resolverIdentificador(), credenciales.password());
        String token = jwtService.generarToken(usuario);
        return LoginResponse.from("Login correcto", usuario, token);
    }

    @GetMapping("/perfil")
    public UserResponse perfil(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        Claims claims = jwtService.validarHeader(authHeader);
        return userService.obtenerPorId(jwtService.obtenerUsuarioId(claims));
    }

    @PutMapping("/perfil")
    public AuthResponse actualizarPerfil(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @Valid @RequestBody PerfilUpdateRequest datos) {
        Claims claims = jwtService.validarHeader(authHeader);
        User actualizado = userService.actualizarPerfilUsuario(jwtService.obtenerUsuarioId(claims), datos);
        String nuevoToken = jwtService.generarToken(actualizado);
        return AuthResponse.from("Perfil actualizado correctamente", actualizado, nuevoToken);
    }

    @PutMapping("/password")
    public Map<String, String> cambiarPassword(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @Valid @RequestBody ChangePasswordRequest datos) {
        Claims claims = jwtService.validarHeader(authHeader);
        userService.cambiarPassword(jwtService.obtenerUsuarioId(claims), datos);
        return Map.of("mensaje", "Contraseña actualizada correctamente");
    }

    @GetMapping("/settings")
    public UserSettingsResponse obtenerSettings(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Claims claims = jwtService.validarHeader(authHeader);
        return userSettingsService.obtenerPorUsuarioId(jwtService.obtenerUsuarioId(claims));
    }

    @PutMapping("/settings")
    public UserSettingsResponse actualizarSettings(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @Valid @RequestBody UserSettingsUpdateRequest datos) {
        Claims claims = jwtService.validarHeader(authHeader);
        return userSettingsService.actualizar(jwtService.obtenerUsuarioId(claims), datos);
    }

    @GetMapping("/plan")
    public UserPlanResponse obtenerPlan(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Claims claims = jwtService.validarHeader(authHeader);
        return userSettingsService.obtenerPlanUsuario(jwtService.obtenerUsuarioId(claims));
    }

    @GetMapping("/admin")
    public Map<String, Object> admin(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        Claims claims = jwtService.requerirAdmin(authHeader);

        Map<String, Object> respuesta = new LinkedHashMap<>();
        respuesta.put("mensaje", "Panel de administración de KeikakuFlow");
        respuesta.put("email", jwtService.obtenerEmail(claims));
        respuesta.put("username", jwtService.obtenerUsername(claims));
        respuesta.put("roles", jwtService.obtenerRoles(claims));
        return respuesta;
    }

    @PostMapping("/renovarJWT")
    public Map<String, Object> renovarToken(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        String token = jwtService.extraerToken(authHeader);
        String nuevoToken = jwtService.renovarToken(token);

        Map<String, Object> respuesta = new LinkedHashMap<>();
        respuesta.put("mensaje", "Token renovado correctamente");
        respuesta.put("token", nuevoToken);
        return respuesta;
    }

    @PostMapping("/borrarJWT")
    public Map<String, Object> borrarToken(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        String token = jwtService.extraerToken(authHeader);
        jwtService.borrarToken(token);

        Map<String, Object> respuesta = new LinkedHashMap<>();
        respuesta.put("mensaje", "Token borrado/invalidado correctamente. Sesión cerrada.");
        return respuesta;
    }
}
