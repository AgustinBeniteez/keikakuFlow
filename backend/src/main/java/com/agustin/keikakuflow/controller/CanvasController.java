package com.agustin.keikakuflow.controller;

import com.agustin.keikakuflow.dto.CanvasDtos.CanvasResponse;
import com.agustin.keikakuflow.dto.CanvasDtos.CanvasUpdateRequest;
import com.agustin.keikakuflow.service.CanvasService;
import com.agustin.keikakuflow.service.JwtService;
import io.jsonwebtoken.Claims;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

/**
 * Controlador REST para Pizarras Excalidraw (CU-16, CU-23).
 */
@RestController
@RequestMapping("/api/projects/{projectId}/channels/{channelId}/canvas")
public class CanvasController {

    private final CanvasService canvasService;
    private final JwtService jwtService;

    public CanvasController(CanvasService canvasService, JwtService jwtService) {
        this.canvasService = canvasService;
        this.jwtService = jwtService;
    }

    @GetMapping
    public CanvasResponse obtener(
            @PathVariable Long projectId,
            @PathVariable Long channelId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Claims claims = jwtService.validarHeader(authHeader);
        Long userId = jwtService.obtenerUsuarioId(claims);
        return canvasService.obtenerPorCanal(projectId, channelId, userId);
    }

    @PutMapping
    public CanvasResponse actualizar(
            @PathVariable Long projectId,
            @PathVariable Long channelId,
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @Valid @RequestBody CanvasUpdateRequest datos) {
        Claims claims = jwtService.validarHeader(authHeader);
        Long userId = jwtService.obtenerUsuarioId(claims);
        return canvasService.actualizarPorCanal(projectId, channelId, userId, datos);
    }
}
