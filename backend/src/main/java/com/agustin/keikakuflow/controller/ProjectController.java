package com.agustin.keikakuflow.controller;

import com.agustin.keikakuflow.dto.ProjectDtos.*;
import com.agustin.keikakuflow.service.JwtService;
import com.agustin.keikakuflow.service.ProjectService;
import io.jsonwebtoken.Claims;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Controlador REST para Proyectos personales/corporativos y Hub del Proyecto (CU-03, CU-07, CU-10, CU-12).
 */
@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    private final ProjectService projectService;
    private final JwtService jwtService;

    public ProjectController(ProjectService projectService, JwtService jwtService) {
        this.projectService = projectService;
        this.jwtService = jwtService;
    }

    @GetMapping
    public List<ProjectSummaryResponse> listarMisProyectos(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Claims claims = jwtService.validarHeader(authHeader);
        return projectService.listarMisProyectos(jwtService.obtenerUsuarioId(claims));
    }

    @PostMapping
    public ResponseEntity<ProjectHubResponse> crear(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @Valid @RequestBody ProjectCreateRequest datos) {
        Claims claims = jwtService.validarHeader(authHeader);
        ProjectHubResponse created = projectService.crearProyectoPersonal(jwtService.obtenerUsuarioId(claims), datos);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/{projectId}")
    public ProjectHubResponse obtenerHub(
            @PathVariable Long projectId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Claims claims = jwtService.validarHeader(authHeader);
        return projectService.obtenerHubProyecto(projectId, jwtService.obtenerUsuarioId(claims));
    }

    @PutMapping("/{projectId}")
    public ProjectSummaryResponse actualizar(
            @PathVariable Long projectId,
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @Valid @RequestBody ProjectUpdateRequest datos) {
        Claims claims = jwtService.validarHeader(authHeader);
        return projectService.actualizarProyecto(projectId, jwtService.obtenerUsuarioId(claims), datos);
    }

    @DeleteMapping("/{projectId}")
    public Map<String, String> eliminar(
            @PathVariable Long projectId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Claims claims = jwtService.validarHeader(authHeader);
        projectService.eliminarProyecto(projectId, jwtService.obtenerUsuarioId(claims));
        return Map.of("mensaje", "Proyecto eliminado correctamente");
    }
}
