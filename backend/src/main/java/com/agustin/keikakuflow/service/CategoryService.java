package com.agustin.keikakuflow.service;

import com.agustin.keikakuflow.dto.CategoryDtos.*;
import com.agustin.keikakuflow.dto.ChannelDtos.ChannelResponse;
import com.agustin.keikakuflow.dto.ProjectDtos.CategoryWithChannelsResponse;
import com.agustin.keikakuflow.entity.Category;
import com.agustin.keikakuflow.entity.Channel;
import com.agustin.keikakuflow.exception.ConflictoException;
import com.agustin.keikakuflow.exception.RecursoNoEncontradoException;
import com.agustin.keikakuflow.repository.CategoryRepository;
import com.agustin.keikakuflow.repository.ChannelRepository;
import com.agustin.keikakuflow.service.ProjectAccessService.ProjectAccessContext;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Servicio CRUD para categorías de canales dentro de un proyecto.
 */
@Service
@Transactional
public class CategoryService {

    private final ProjectAccessService accessService;
    private final CategoryRepository categoryRepository;
    private final ChannelRepository channelRepository;
    private final ChannelService channelService;

    public CategoryService(
            ProjectAccessService accessService,
            CategoryRepository categoryRepository,
            ChannelRepository channelRepository,
            ChannelService channelService) {
        this.accessService = accessService;
        this.categoryRepository = categoryRepository;
        this.channelRepository = channelRepository;
        this.channelService = channelService;
    }

    @Transactional(readOnly = true)
    public List<CategoryWithChannelsResponse> listarConCanales(Long projectId, Long userId) {
        ProjectAccessContext access = accessService.requireMemberAccess(projectId, userId);
        return construirCategoriasConCanales(projectId, access);
    }

    @Transactional(readOnly = true)
    public List<CategoryWithChannelsResponse> construirCategoriasConCanales(
            Long projectId,
            ProjectAccessContext access) {
        List<Category> categories = categoryRepository.findByProjectIdOrderByPositionAscIdAsc(projectId);
        List<Channel> visibleChannels = accessService.filterVisibleChannels(
                channelRepository.findByProjectIdOrdered(projectId),
                access);

        Map<Long, List<ChannelResponse>> channelsByCategory = new LinkedHashMap<>();
        for (Category category : categories) {
            channelsByCategory.put(category.getId(), new ArrayList<>());
        }
        for (Channel channel : visibleChannels) {
            List<ChannelResponse> list = channelsByCategory.get(channel.getCategory().getId());
            if (list != null) {
                list.add(ChannelResponse.from(channel));
            }
        }

        return categories.stream()
                .map(category -> new CategoryWithChannelsResponse(
                        category.getId(),
                        projectId,
                        category.getName(),
                        category.getPosition(),
                        channelsByCategory.getOrDefault(category.getId(), List.of())))
                .toList();
    }

    public CategoryResponse crear(Long projectId, Long userId, CategoryCreateRequest datos) {
        ProjectAccessContext access = accessService.requireManageChannels(projectId, userId);
        String nombre = datos.name().trim();

        if (categoryRepository.existsByProjectIdAndNameIgnoreCase(projectId, nombre)) {
            throw new ConflictoException(
                    "apiErrors.category.nameAlreadyExists",
                    "Ya existe una categoría con el nombre: " + nombre,
                    Map.of("name", nombre));
        }

        int position = datos.position() != null
                ? datos.position()
                : categoryRepository.findByProjectIdOrderByPositionAscIdAsc(projectId).size();

        Category created = categoryRepository.save(Category.builder()
                .project(access.project())
                .name(nombre)
                .position(position)
                .build());

        return CategoryResponse.from(created);
    }

    public CategoryResponse actualizar(
            Long projectId,
            Long categoryId,
            Long userId,
            CategoryUpdateRequest datos) {
        accessService.requireManageChannels(projectId, userId);

        Category category = categoryRepository.findByIdAndProjectId(categoryId, projectId)
                .orElseThrow(() -> new RecursoNoEncontradoException(
                        "apiErrors.category.notFound",
                        "Categoría no encontrada con id: " + categoryId));

        String nombre = datos.name().trim();
        if (!category.getName().equalsIgnoreCase(nombre)
                && categoryRepository.existsByProjectIdAndNameIgnoreCase(projectId, nombre)) {
            throw new ConflictoException(
                    "apiErrors.category.nameAlreadyExists",
                    "Ya existe una categoría con el nombre: " + nombre,
                    Map.of("name", nombre));
        }

        category.setName(nombre);
        if (datos.position() != null) {
            category.setPosition(datos.position());
        }

        return CategoryResponse.from(categoryRepository.save(category));
    }

    public void eliminar(Long projectId, Long categoryId, Long userId) {
        accessService.requireManageChannels(projectId, userId);

        Category category = categoryRepository.findByIdAndProjectId(categoryId, projectId)
                .orElseThrow(() -> new RecursoNoEncontradoException(
                        "apiErrors.category.notFound",
                        "Categoría no encontrada con id: " + categoryId));

        List<Channel> channels = channelRepository.findByCategoryIdOrderByPositionAscIdAsc(category.getId());
        channelService.eliminarCanalesEnCascada(channels);
        categoryRepository.delete(category);
    }
}
