package com.agustin.keikakuflow.controller;

import com.agustin.keikakuflow.dto.AuthDtos.*;
import com.agustin.keikakuflow.dto.UserDtos.UserResponse;
import com.agustin.keikakuflow.entity.User;
import com.agustin.keikakuflow.service.JwtService;
import com.agustin.keikakuflow.service.UserService;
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
    private final JwtService jwtService;

    public AuthController(UserService userService, JwtService jwtService) {
        this.userService = userService;
        this.jwtService = jwtService;
    }

    @PostMapping("/registro")
    public ResponseEntity<Map<String, Object>> registrar(@Valid @RequestBody RegistroRequest datos) {
        User usuario = userService.registrar(datos);
        String token = jwtService.generarToken(usuario);

        Map<String, Object> respuesta = new LinkedHashMap<>();
        respuesta.put("mensaje", "Usuario registrado correctamente");
        respuesta.put("usuario", UserResponse.from(usuario));
        respuesta.put("token", token);
        return ResponseEntity.status(HttpStatus.CREATED).body(respuesta);
    }

    @PostMapping("/login")
    public Map<String, Object> login(@Valid @RequestBody LoginRequest credenciales) {
        User usuario = userService.autenticar(credenciales.resolverIdentificador(), credenciales.password());
        String token = jwtService.generarToken(usuario);

        Map<String, Object> respuesta = new LinkedHashMap<>();
        respuesta.put("mensaje", "Login correcto");
        respuesta.put("id", usuario.getId());
        respuesta.put("username", usuario.getUsername());
        respuesta.put("email", usuario.getEmail());
        respuesta.put("avatarUrl", usuario.getAvatarUrl());
        respuesta.put("systemRole", usuario.getSystemRole());
        respuesta.put("token", token);
        return respuesta;
    }

    @GetMapping("/perfil")
    public UserResponse perfil(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        Claims claims = jwtService.validarHeader(authHeader);
        return userService.obtenerPorId(jwtService.obtenerUsuarioId(claims));
    }

    @PutMapping("/perfil")
    public UserResponse actualizarPerfil(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @Valid @RequestBody PerfilUpdateRequest datos) {
        Claims claims = jwtService.validarHeader(authHeader);
        return userService.actualizarPerfil(jwtService.obtenerUsuarioId(claims), datos);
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
