package com.agustin.keikakuflow.controller;

import com.agustin.keikakuflow.dto.CategoryDtos.*;
import com.agustin.keikakuflow.dto.ProjectDtos.CategoryWithChannelsResponse;
import com.agustin.keikakuflow.service.CategoryService;
import com.agustin.keikakuflow.service.JwtService;
import io.jsonwebtoken.Claims;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Controlador REST para Categorías de canales dentro de un proyecto.
 */
@RestController
@RequestMapping("/api/projects/{projectId}/categories")
public class CategoryController {

    private final CategoryService categoryService;
    private final JwtService jwtService;

    public CategoryController(CategoryService categoryService, JwtService jwtService) {
        this.categoryService = categoryService;
        this.jwtService = jwtService;
    }

    @GetMapping
    public List<CategoryWithChannelsResponse> listar(
            @PathVariable Long projectId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Claims claims = jwtService.validarHeader(authHeader);
        return categoryService.listarConCanales(projectId, jwtService.obtenerUsuarioId(claims));
    }

    @PostMapping
    public ResponseEntity<CategoryResponse> crear(
            @PathVariable Long projectId,
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @Valid @RequestBody CategoryCreateRequest datos) {
        Claims claims = jwtService.validarHeader(authHeader);
        CategoryResponse created = categoryService.crear(projectId, jwtService.obtenerUsuarioId(claims), datos);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{categoryId}")
    public CategoryResponse actualizar(
            @PathVariable Long projectId,
            @PathVariable Long categoryId,
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @Valid @RequestBody CategoryUpdateRequest datos) {
        Claims claims = jwtService.validarHeader(authHeader);
        return categoryService.actualizar(projectId, categoryId, jwtService.obtenerUsuarioId(claims), datos);
    }

    @DeleteMapping("/{categoryId}")
    public Map<String, String> eliminar(
            @PathVariable Long projectId,
            @PathVariable Long categoryId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Claims claims = jwtService.validarHeader(authHeader);
        categoryService.eliminar(projectId, categoryId, jwtService.obtenerUsuarioId(claims));
        return Map.of("mensaje", "Categoría eliminada correctamente");
    }
}
