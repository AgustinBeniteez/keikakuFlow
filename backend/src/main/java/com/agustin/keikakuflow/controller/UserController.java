package com.agustin.keikakuflow.controller;

import com.agustin.keikakuflow.dto.UserDtos.*;
import com.agustin.keikakuflow.entity.enums.SystemRole;
import com.agustin.keikakuflow.exception.AccesoDenegadoException;
import com.agustin.keikakuflow.service.JwtService;
import com.agustin.keikakuflow.service.PaginacionHelper;
import com.agustin.keikakuflow.service.UserService;
import io.jsonwebtoken.Claims;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * Controlador CRUD para la entidad User (administración y búsqueda por @username).
 */
@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;
    private final JwtService jwtService;

    public UserController(UserService userService, JwtService jwtService) {
        this.userService = userService;
        this.jwtService = jwtService;
    }

    @GetMapping
    public Page<UserResponse> listar(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestParam(required = false) String username,
            @RequestParam(required = false) String email,
            @RequestParam(required = false) SystemRole systemRole,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String dir) {
        jwtService.requerirAdmin(authHeader);
        Pageable pageable = PaginacionHelper.crearPageable(page, size, sortBy, dir);
        return userService.listar(username, email, systemRole, pageable);
    }

    @GetMapping("/buscar")
    public UserResponse buscarPorUsername(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestParam String username) {
        jwtService.validarHeader(authHeader);
        return userService.obtenerPorUsername(username);
    }

    @GetMapping("/{id}")
    public UserResponse obtenerPorId(
            @PathVariable Long id,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Claims claims = jwtService.validarHeader(authHeader);
        if (!jwtService.esAdmin(claims) && !jwtService.obtenerUsuarioId(claims).equals(id)) {
            throw new AccesoDenegadoException(
                    "apiErrors.user.forbiddenProfile",
                    "No tienes permiso para consultar otro usuario");
        }
        return userService.obtenerPorId(id);
    }

    @PostMapping
    public ResponseEntity<UserResponse> crear(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @Valid @RequestBody UserCreateRequest usuario) {
        jwtService.requerirAdmin(authHeader);
        return ResponseEntity.status(HttpStatus.CREATED).body(userService.crear(usuario));
    }

    @PutMapping("/{id}")
    public UserResponse actualizar(
            @PathVariable Long id,
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @Valid @RequestBody UserUpdateRequest usuario) {
        jwtService.requerirAdmin(authHeader);
        return userService.actualizar(id, usuario);
    }

    @DeleteMapping("/{id}")
    public Map<String, String> eliminar(
            @PathVariable Long id,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        jwtService.requerirAdmin(authHeader);
        userService.eliminar(id);
        return Map.of("mensaje", "Usuario eliminado correctamente");
    }
}
