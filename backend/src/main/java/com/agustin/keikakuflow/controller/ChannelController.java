package com.agustin.keikakuflow.controller;

import com.agustin.keikakuflow.dto.ChannelDtos.*;
import com.agustin.keikakuflow.entity.enums.ChannelType;
import com.agustin.keikakuflow.service.ChannelService;
import com.agustin.keikakuflow.service.JwtService;
import io.jsonwebtoken.Claims;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Controlador REST para Canales temáticos con búsqueda y filtrado (CU-13).
 */
@RestController
@RequestMapping("/api/projects/{projectId}/channels")
public class ChannelController {

    private final ChannelService channelService;
    private final JwtService jwtService;

    public ChannelController(ChannelService channelService, JwtService jwtService) {
        this.channelService = channelService;
        this.jwtService = jwtService;
    }

    @GetMapping
    public List<ChannelResponse> listar(
            @PathVariable Long projectId,
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) ChannelType type,
            @RequestParam(required = false) Long categoryId) {
        Claims claims = jwtService.validarHeader(authHeader);
        return channelService.listarPorProyecto(
                projectId,
                jwtService.obtenerUsuarioId(claims),
                q,
                type,
                categoryId);
    }

    @GetMapping("/{channelId}")
    public ChannelResponse obtenerPorId(
            @PathVariable Long projectId,
            @PathVariable Long channelId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Claims claims = jwtService.validarHeader(authHeader);
        return channelService.obtenerPorId(projectId, channelId, jwtService.obtenerUsuarioId(claims));
    }

    @PostMapping
    public ResponseEntity<ChannelResponse> crear(
            @PathVariable Long projectId,
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @Valid @RequestBody ChannelCreateRequest datos) {
        Claims claims = jwtService.validarHeader(authHeader);
        ChannelResponse created = channelService.crear(projectId, jwtService.obtenerUsuarioId(claims), datos);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{channelId}")
    public ChannelResponse actualizar(
            @PathVariable Long projectId,
            @PathVariable Long channelId,
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @Valid @RequestBody ChannelUpdateRequest datos) {
        Claims claims = jwtService.validarHeader(authHeader);
        return channelService.actualizar(projectId, channelId, jwtService.obtenerUsuarioId(claims), datos);
    }

    @DeleteMapping("/{channelId}")
    public Map<String, String> eliminar(
            @PathVariable Long projectId,
            @PathVariable Long channelId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Claims claims = jwtService.validarHeader(authHeader);
        channelService.eliminar(projectId, channelId, jwtService.obtenerUsuarioId(claims));
        return Map.of("mensaje", "Canal eliminado correctamente");
    }
}
