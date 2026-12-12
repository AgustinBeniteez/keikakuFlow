package com.agustin.keikakuflow.service;

import com.agustin.keikakuflow.entity.User;
import com.agustin.keikakuflow.entity.enums.SystemRole;
import com.agustin.keikakuflow.exception.AccesoDenegadoException;
import com.agustin.keikakuflow.exception.AutenticacionException;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Servicio encargado de generar, validar, renovar y revocar (borrar) tokens JWT.
 */
@Service
public class JwtService {

    private final SecretKey key;
    private final long expiracionMs;

    // Lista negra de tokens invalidados (borrados al cerrar sesión o renovar)
    private final Set<String> tokensInvalidados = ConcurrentHashMap.newKeySet();

    public JwtService(
            @Value("${jwt.secret}") String claveSecreta,
            @Value("${jwt.expiration-ms:3600000}") long expiracionMs) {
        this.key = Keys.hmacShaKeyFor(claveSecreta.getBytes(StandardCharsets.UTF_8));
        this.expiracionMs = expiracionMs;
    }

    /**
     * Genera un token JWT con id, username, email (subject) y rol de sistema del usuario.
     */
    public String generarToken(User usuario) {
        List<String> roles = List.of(usuario.getSystemRole().name());
        return generarTokenDesdeDatos(usuario.getId(), usuario.getUsername(), usuario.getEmail(), roles);
    }

    private String generarTokenDesdeDatos(Long id, String username, String email, List<String> roles) {
        Date ahora = new Date();
        return Jwts.builder()
                .id(UUID.randomUUID().toString())
                .subject(email)
                .claim("usuarioId", id)
                .claim("username", username)
                .claim("roles", roles)
                .issuedAt(ahora)
                .expiration(new Date(ahora.getTime() + expiracionMs))
                .signWith(key)
                .compact();
    }

    /**
     * Renueva un token JWT válido, invalidando el anterior y devolviendo uno nuevo con tiempo extendido.
     */
    public String renovarToken(String token) {
        Claims claims = validarYObtenerClaims(token);
        Long usuarioId = claims.get("usuarioId", Number.class).longValue();
        String username = claims.get("username", String.class);
        String email = claims.getSubject();
        List<String> roles = extraerListaRoles(claims);

        tokensInvalidados.add(token);
        return generarTokenDesdeDatos(usuarioId, username, email, roles);
    }

    /**
     * Invalida (borra) un token añadiéndolo a la lista negra.
     */
    public void borrarToken(String token) {
        validarYObtenerClaims(token);
        tokensInvalidados.add(token);
    }

    /**
     * Valida el token y devuelve los Claims. Lanza AutenticacionException si es inválido, expirado o revocado.
     */
    public Claims validarYObtenerClaims(String token) {
        if (tokensInvalidados.contains(token)) {
            throw new AutenticacionException(
                    "apiErrors.auth.tokenInvalidated",
                    "Token invalidado. Debe iniciar sesión de nuevo.");
        }
        try {
            return Jwts.parser()
                    .verifyWith(key)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
        } catch (ExpiredJwtException ex) {
            throw new AutenticacionException(
                    "apiErrors.auth.tokenExpired",
                    "Token expirado. Debe iniciar sesión de nuevo.");
        } catch (Exception ex) {
            throw new AutenticacionException(
                    "apiErrors.auth.tokenInvalid",
                    "Token inválido: " + ex.getMessage());
        }
    }

    /**
     * Extrae el token de la cabecera Authorization: Bearer <token>.
     */
    public String extraerToken(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new AutenticacionException(
                    "apiErrors.auth.tokenMissing",
                    "Token no proporcionado. Use el header Authorization: Bearer <token>");
        }
        String token = authHeader.substring(7).trim();
        if (token.isEmpty()) {
            throw new AutenticacionException(
                    "apiErrors.auth.tokenEmpty",
                    "Token vacío en la cabecera Authorization");
        }
        return token;
    }

    public Claims validarHeader(String authHeader) {
        return validarYObtenerClaims(extraerToken(authHeader));
    }

    public Long obtenerUsuarioId(Claims claims) {
        return claims.get("usuarioId", Number.class).longValue();
    }

    public String obtenerEmail(Claims claims) {
        return claims.getSubject();
    }

    public String obtenerUsername(Claims claims) {
        return claims.get("username", String.class);
    }

    public List<String> obtenerRoles(Claims claims) {
        return extraerListaRoles(claims);
    }

    public boolean esAdmin(Claims claims) {
        return extraerListaRoles(claims).contains(SystemRole.ROLE_ADMIN.name());
    }

    /**
     * Valida el token y exige que el usuario tenga el rol ROLE_ADMIN.
     */
    public Claims requerirAdmin(String authHeader) {
        Claims claims = validarHeader(authHeader);
        if (!esAdmin(claims)) {
            throw new AccesoDenegadoException(
                    "apiErrors.auth.adminRequired",
                    "Acceso denegado. Se requiere rol ROLE_ADMIN para esta operación.");
        }
        return claims;
    }

    private List<String> extraerListaRoles(Claims claims) {
        Object rolesObj = claims.get("roles");
        if (rolesObj instanceof Collection<?> coleccion) {
            List<String> resultado = new ArrayList<>();
            for (Object item : coleccion) {
                resultado.add(String.valueOf(item));
            }
            return resultado;
        }
        return List.of();
    }
}
