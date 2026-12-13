package com.agustin.keikakuflow.service;

import com.agustin.keikakuflow.dto.ChannelDtos.*;
import com.agustin.keikakuflow.entity.*;
import com.agustin.keikakuflow.entity.enums.ChannelType;
import com.agustin.keikakuflow.exception.AccesoDenegadoException;
import com.agustin.keikakuflow.exception.ConflictoException;
import com.agustin.keikakuflow.exception.RecursoNoEncontradoException;
import com.agustin.keikakuflow.repository.*;
import com.agustin.keikakuflow.service.ProjectAccessService.ProjectAccessContext;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * Servicio de gestión, búsqueda y filtrado de canales temáticos (CU-13).
 */
@Service
@Transactional
public class ChannelService {

    public static final String EMPTY_EXCALIDRAW_JSON = "{\"elements\":[],\"appState\":{},\"files\":{}}";

    private final ProjectAccessService accessService;
    private final CategoryRepository categoryRepository;
    private final ChannelRepository channelRepository;
    private final ChannelPermissionRepository channelPermissionRepository;
    private final CanvasRepository canvasRepository;
    private final NoteRepository noteRepository;
    private final NoteCommentRepository noteCommentRepository;
    private final MessageRepository messageRepository;
    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    public ChannelService(
            ProjectAccessService accessService,
            CategoryRepository categoryRepository,
            ChannelRepository channelRepository,
            ChannelPermissionRepository channelPermissionRepository,
            CanvasRepository canvasRepository,
            NoteRepository noteRepository,
            NoteCommentRepository noteCommentRepository,
            MessageRepository messageRepository,
            TaskRepository taskRepository,
            UserRepository userRepository) {
        this.accessService = accessService;
        this.categoryRepository = categoryRepository;
        this.channelRepository = channelRepository;
        this.channelPermissionRepository = channelPermissionRepository;
        this.canvasRepository = canvasRepository;
        this.noteRepository = noteRepository;
        this.noteCommentRepository = noteCommentRepository;
        this.messageRepository = messageRepository;
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<ChannelResponse> listarPorProyecto(
            Long projectId,
            Long userId,
            String query,
            ChannelType type,
            Long categoryId) {
        ProjectAccessContext access = accessService.requireMemberAccess(projectId, userId);
        List<Channel> visible = accessService.filterVisibleChannels(
                channelRepository.findByProjectIdOrdered(projectId),
                access);

        String normalizedQuery = query != null ? query.trim().toLowerCase(Locale.ROOT) : "";

        return visible.stream()
                .filter(channel -> categoryId == null || channel.getCategory().getId().equals(categoryId))
                .filter(channel -> type == null || channel.getType() == type)
                .filter(channel -> normalizedQuery.isEmpty()
                        || channel.getName().toLowerCase(Locale.ROOT).contains(normalizedQuery)
                        || channel.getCategory().getName().toLowerCase(Locale.ROOT).contains(normalizedQuery))
                .map(ChannelResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public ChannelResponse obtenerPorId(Long projectId, Long channelId, Long userId) {
        ProjectAccessContext access = accessService.requireMemberAccess(projectId, userId);
        Channel channel = channelRepository.findByIdAndProjectId(channelId, projectId)
                .orElseThrow(() -> new RecursoNoEncontradoException(
                        "apiErrors.channel.notFound",
                        "Canal no encontrado con id: " + channelId));
        if (!accessService.canViewChannel(channel, access)) {
            throw new AccesoDenegadoException(
                    "apiErrors.channel.accessDenied",
                    "No tienes acceso a este canal");
        }
        return ChannelResponse.from(channel);
    }

    public ChannelResponse crear(Long projectId, Long userId, ChannelCreateRequest datos) {
        accessService.requireManageChannels(projectId, userId);

        Category category = categoryRepository.findByIdAndProjectId(datos.categoryId(), projectId)
                .orElseThrow(() -> new RecursoNoEncontradoException(
                        "apiErrors.category.notFound",
                        "Categoría no encontrada con id: " + datos.categoryId()));

        String nombre = datos.name().trim();
        if (channelRepository.existsByCategoryIdAndNameIgnoreCase(category.getId(), nombre)) {
            throw new ConflictoException(
                    "apiErrors.channel.nameAlreadyExists",
                    "Ya existe un canal con el nombre: " + nombre,
                    Map.of("name", nombre));
        }

        int position = datos.position() != null
                ? datos.position()
                : channelRepository.findByCategoryIdOrderByPositionAscIdAsc(category.getId()).size();

        Channel channel = channelRepository.save(Channel.builder()
                .category(category)
                .name(nombre)
                .type(datos.type())
                .position(position)
                .isPrivate(Boolean.TRUE.equals(datos.isPrivate()))
                .build());

        if (channel.getType() == ChannelType.CANVAS) {
            User creator = userRepository.findById(userId).orElse(null);
            crearLienzoInicial(channel, creator);
        }

        return ChannelResponse.from(channel);
    }

    public ChannelResponse actualizar(Long projectId, Long channelId, Long userId, ChannelUpdateRequest datos) {
        accessService.requireManageChannels(projectId, userId);

        Channel channel = channelRepository.findByIdAndProjectId(channelId, projectId)
                .orElseThrow(() -> new RecursoNoEncontradoException(
                        "apiErrors.channel.notFound",
                        "Canal no encontrado con id: " + channelId));

        Category targetCategory = channel.getCategory();
        if (datos.categoryId() != null && !datos.categoryId().equals(targetCategory.getId())) {
            targetCategory = categoryRepository.findByIdAndProjectId(datos.categoryId(), projectId)
                    .orElseThrow(() -> new RecursoNoEncontradoException(
                            "apiErrors.category.notFound",
                            "Categoría no encontrada con id: " + datos.categoryId()));
        }

        String nombre = datos.name().trim();
        boolean changedCategory = !targetCategory.getId().equals(channel.getCategory().getId());
        boolean changedName = !channel.getName().equalsIgnoreCase(nombre);
        if ((changedCategory || changedName)
                && channelRepository.existsByCategoryIdAndNameIgnoreCase(targetCategory.getId(), nombre)) {
            throw new ConflictoException(
                    "apiErrors.channel.nameAlreadyExists",
                    "Ya existe un canal con el nombre: " + nombre,
                    Map.of("name", nombre));
        }

        channel.setCategory(targetCategory);
        channel.setName(nombre);
        if (datos.position() != null) {
            channel.setPosition(datos.position());
        }
        if (datos.isPrivate() != null) {
            channel.setIsPrivate(datos.isPrivate());
        }

        return ChannelResponse.from(channelRepository.save(channel));
    }

    public void eliminar(Long projectId, Long channelId, Long userId) {
        accessService.requireManageChannels(projectId, userId);

        Channel channel = channelRepository.findByIdAndProjectId(channelId, projectId)
                .orElseThrow(() -> new RecursoNoEncontradoException(
                        "apiErrors.channel.notFound",
                        "Canal no encontrado con id: " + channelId));

        eliminarCanalesEnCascada(List.of(channel));
    }

    public void crearLienzoInicial(Channel channel, User creator) {
        canvasRepository.save(Canvas.builder()
                .channel(channel)
                .title(channel.getName())
                .diagramData(EMPTY_EXCALIDRAW_JSON)
                .lastModifiedBy(creator)
                .build());
    }

    public void eliminarCanalesEnCascada(List<Channel> channels) {
        if (channels.isEmpty()) {
            return;
        }
        List<Long> channelIds = channels.stream().map(Channel::getId).toList();

        List<Note> notes = noteRepository.findByChannelIdIn(channelIds);
        if (!notes.isEmpty()) {
            List<Long> noteIds = notes.stream().map(Note::getId).toList();
            noteCommentRepository.deleteByNoteIdIn(noteIds);
            noteRepository.deleteByChannelIdIn(channelIds);
        }

        messageRepository.deleteByChannelIdIn(channelIds);
        taskRepository.deleteByChannelIdIn(channelIds);
        canvasRepository.deleteByChannelIdIn(channelIds);
        channelPermissionRepository.deleteByChannelIdIn(channelIds);
        channelRepository.deleteAll(channels);
    }
}
