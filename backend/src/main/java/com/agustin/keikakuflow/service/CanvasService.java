package com.agustin.keikakuflow.service;

import com.agustin.keikakuflow.dto.CanvasDtos.CanvasResponse;
import com.agustin.keikakuflow.dto.CanvasDtos.CanvasUpdateRequest;
import com.agustin.keikakuflow.entity.Canvas;
import com.agustin.keikakuflow.entity.Channel;
import com.agustin.keikakuflow.entity.User;
import com.agustin.keikakuflow.entity.enums.ChannelType;
import com.agustin.keikakuflow.exception.AccesoDenegadoException;
import com.agustin.keikakuflow.exception.RecursoNoEncontradoException;
import com.agustin.keikakuflow.exception.ValidacionNegocioException;
import com.agustin.keikakuflow.repository.CanvasRepository;
import com.agustin.keikakuflow.repository.ChannelRepository;
import com.agustin.keikakuflow.repository.UserRepository;
import com.agustin.keikakuflow.service.ProjectAccessService.ProjectAccessContext;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

/**
 * Servicio para consultar y guardar el lienzo Excalidraw de un canal CANVAS
 */
@Service
@Transactional
public class CanvasService {

    private final ProjectAccessService accessService;
    private final ChannelRepository channelRepository;
    private final CanvasRepository canvasRepository;
    private final UserRepository userRepository;
    private final ObjectMapper objectMapper;

    public CanvasService(
            ProjectAccessService accessService,
            ChannelRepository channelRepository,
            CanvasRepository canvasRepository,
            UserRepository userRepository,
            ObjectMapper objectMapper) {
        this.accessService = accessService;
        this.channelRepository = channelRepository;
        this.canvasRepository = canvasRepository;
        this.userRepository = userRepository;
        this.objectMapper = objectMapper;
    }

    public CanvasResponse obtenerPorCanal(Long projectId, Long channelId, Long userId) {
        ProjectAccessContext access = accessService.requireMemberAccess(projectId, userId);
        Channel channel = buscarCanalCanvas(projectId, channelId);

        if (!accessService.canViewChannel(channel, access)) {
            throw new AccesoDenegadoException(
                    "apiErrors.channel.accessDenied",
                    "No tienes acceso a este canal");
        }

        Canvas canvas = obtenerOCrearLienzo(channel, userId);
        return CanvasResponse.from(canvas);
    }

    public CanvasResponse actualizarPorCanal(
            Long projectId,
            Long channelId,
            Long userId,
            CanvasUpdateRequest datos) {
        ProjectAccessContext access = accessService.requireMemberAccess(projectId, userId);
        Channel channel = buscarCanalCanvas(projectId, channelId);

        if (!accessService.canWriteChannel(channel, access)) {
            throw new AccesoDenegadoException(
                    "apiErrors.canvas.writeDenied",
                    "No tienes permisos para editar esta pizarra");
        }

        validarJsonDiagrama(datos.diagramData());

        Canvas canvas = obtenerOCrearLienzo(channel, userId);

        if (datos.title() != null && !datos.title().isBlank()) {
            canvas.setTitle(datos.title().trim());
        }
        canvas.setDiagramData(datos.diagramData());

        Optional<User> editorOpt = userRepository.findById(userId);
        if (editorOpt.isPresent()) {
            canvas.setLastModifiedBy(editorOpt.get());
        }

        Canvas guardado = canvasRepository.save(canvas);
        return CanvasResponse.from(guardado);
    }

    private Channel buscarCanalCanvas(Long projectId, Long channelId) {
        Optional<Channel> channelOpt = channelRepository.findByIdAndProjectId(channelId, projectId);
        if (channelOpt.isEmpty()) {
            throw new RecursoNoEncontradoException(
                    "apiErrors.channel.notFound",
                    "Canal no encontrado con id: " + channelId);
        }

        Channel channel = channelOpt.get();
        if (channel.getType() != ChannelType.CANVAS) {
            throw new ValidacionNegocioException(
                    "apiErrors.canvas.invalidChannelType",
                    "Este canal no es de tipo CANVAS");
        }
        return channel;
    }

    private Canvas obtenerOCrearLienzo(Channel channel, Long userId) {
        Optional<Canvas> canvasOpt = canvasRepository.findByChannelId(channel.getId());
        if (canvasOpt.isPresent()) {
            return canvasOpt.get();
        }

        User creator = null;
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isPresent()) {
            creator = userOpt.get();
        }

        Canvas nuevoCanvas = new Canvas();
        nuevoCanvas.setChannel(channel);
        nuevoCanvas.setTitle(channel.getName());
        nuevoCanvas.setDiagramData(ChannelService.EMPTY_EXCALIDRAW_JSON);
        nuevoCanvas.setLastModifiedBy(creator);
        return canvasRepository.save(nuevoCanvas);
    }

    private void validarJsonDiagrama(String diagramData) {
        try {
            JsonNode nodo = objectMapper.readTree(diagramData);
            if (nodo == null || !nodo.isObject()) {
                throw new ValidacionNegocioException(
                        "apiErrors.canvas.invalidDiagramJson",
                        "Los datos del diagrama deben ser un objeto JSON válido");
            }
        } catch (JsonProcessingException ex) {
            throw new ValidacionNegocioException(
                    "apiErrors.canvas.invalidDiagramJson",
                    "Los datos del diagrama no tienen un formato JSON válido");
        }
    }
}
