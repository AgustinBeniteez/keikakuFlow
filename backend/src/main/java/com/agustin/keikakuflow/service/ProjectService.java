package com.agustin.keikakuflow.service;

import com.agustin.keikakuflow.dto.ProjectDtos.*;
import com.agustin.keikakuflow.entity.*;
import com.agustin.keikakuflow.entity.enums.ChannelType;
import com.agustin.keikakuflow.entity.enums.PlanType;
import com.agustin.keikakuflow.entity.enums.SubscriptionStatus;
import com.agustin.keikakuflow.exception.RecursoNoEncontradoException;
import com.agustin.keikakuflow.exception.ValidacionNegocioException;
import com.agustin.keikakuflow.repository.*;
import com.agustin.keikakuflow.service.ProjectAccessService.ProjectAccessContext;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

/**
 * Servicio de gestión del ciclo de vida y Hub de proyectos (CU-03, CU-07, CU-10, CU-12).
 */
@Service
@Transactional
public class ProjectService {

    public static final int FREE_PROJECTS_LIMIT = 3;

    private final ProjectRepository projectRepository;
    private final ProjectMemberRepository projectMemberRepository;
    private final RoleRepository roleRepository;
    private final CategoryRepository categoryRepository;
    private final ChannelRepository channelRepository;
    private final NoteRepository noteRepository;
    private final TaskRepository taskRepository;
    private final TagRepository tagRepository;
    private final InvitationRepository invitationRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final UserRepository userRepository;
    private final ProjectAccessService accessService;
    private final CategoryService categoryService;
    private final ChannelService channelService;

    public ProjectService(
            ProjectRepository projectRepository,
            ProjectMemberRepository projectMemberRepository,
            RoleRepository roleRepository,
            CategoryRepository categoryRepository,
            ChannelRepository channelRepository,
            NoteRepository noteRepository,
            TaskRepository taskRepository,
            TagRepository tagRepository,
            InvitationRepository invitationRepository,
            SubscriptionRepository subscriptionRepository,
            UserRepository userRepository,
            ProjectAccessService accessService,
            CategoryService categoryService,
            ChannelService channelService) {
        this.projectRepository = projectRepository;
        this.projectMemberRepository = projectMemberRepository;
        this.roleRepository = roleRepository;
        this.categoryRepository = categoryRepository;
        this.channelRepository = channelRepository;
        this.noteRepository = noteRepository;
        this.taskRepository = taskRepository;
        this.tagRepository = tagRepository;
        this.invitationRepository = invitationRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.userRepository = userRepository;
        this.accessService = accessService;
        this.categoryService = categoryService;
        this.channelService = channelService;
    }

    @Transactional(readOnly = true)
    public List<ProjectSummaryResponse> listarMisProyectos(Long userId) {
        return projectRepository.findAccessibleByUserId(userId)
                .stream()
                .map(project -> toSummaryResponse(project, accessService.resolveAccess(project, userId)))
                .toList();
    }

    @Transactional(readOnly = true)
    public ProjectHubResponse obtenerHubProyecto(Long projectId, Long userId) {
        ProjectAccessContext access = accessService.requireMemberAccess(projectId, userId);
        return toHubResponse(access);
    }

    public ProjectHubResponse crearProyectoPersonal(Long userId, ProjectCreateRequest datos) {
        User owner = userRepository.findById(userId)
                .orElseThrow(() -> new RecursoNoEncontradoException(
                        "apiErrors.user.notFound",
                        "Usuario no encontrado con id: " + userId));

        boolean isPro = subscriptionRepository.existsByUserIdAndStatus(userId, SubscriptionStatus.ACTIVE);
        if (!isPro) {
            long personalProjects = projectRepository.countByOwnerIdAndCompanyIsNull(userId);
            if (personalProjects >= FREE_PROJECTS_LIMIT) {
                throw new ValidacionNegocioException(
                        "apiErrors.project.freeLimitReached",
                        "Has alcanzado el límite de " + FREE_PROJECTS_LIMIT + " proyectos personales del plan Free",
                        Map.of("max", FREE_PROJECTS_LIMIT));
            }
        }

        Project project = projectRepository.save(Project.builder()
                .owner(owner)
                .name(datos.name().trim())
                .description(normalizarOpcional(datos.description()))
                .iconUrl(normalizarOpcional(datos.iconUrl()))
                .bannerUrl(normalizarOpcional(datos.bannerUrl()))
                .planType(PlanType.FREE)
                .build());

        Role ownerRole = inicializarRolesPorDefecto(project);
        projectMemberRepository.save(ProjectMember.builder()
                .project(project)
                .user(owner)
                .role(ownerRole)
                .build());

        inicializarEstructuraBase(project, owner);

        ProjectAccessContext access = accessService.resolveAccess(project, userId);
        return toHubResponse(access);
    }

    public ProjectSummaryResponse actualizarProyecto(Long projectId, Long userId, ProjectUpdateRequest datos) {
        ProjectAccessContext access = accessService.requireManageProject(projectId, userId);
        Project project = access.project();

        project.setName(datos.name().trim());
        if (datos.description() != null) {
            project.setDescription(normalizarOpcional(datos.description()));
        }
        if (datos.iconUrl() != null) {
            project.setIconUrl(normalizarOpcional(datos.iconUrl()));
        }
        if (datos.bannerUrl() != null) {
            project.setBannerUrl(normalizarOpcional(datos.bannerUrl()));
        }

        Project saved = projectRepository.save(project);
        return toSummaryResponse(saved, access);
    }

    public void eliminarProyecto(Long projectId, Long userId) {
        ProjectAccessContext access = accessService.requireOwner(projectId, userId);
        Project project = access.project();

        List<Subscription> boostedSubscriptions = subscriptionRepository.findByProjectId(projectId);
        for (Subscription subscription : boostedSubscriptions) {
            subscription.setProject(null);
        }
        if (!boostedSubscriptions.isEmpty()) {
            subscriptionRepository.saveAll(boostedSubscriptions);
        }

        List<Channel> channels = channelRepository.findByProjectIdOrdered(projectId);
        channelService.eliminarCanalesEnCascada(channels);

        categoryRepository.deleteByProjectId(projectId);
        tagRepository.deleteByProjectId(projectId);
        invitationRepository.deleteByProjectId(projectId);
        projectMemberRepository.deleteByProjectId(projectId);
        roleRepository.deleteByProjectId(projectId);
        projectRepository.delete(project);
    }

    private Role inicializarRolesPorDefecto(Project project) {
        Role ownerRole = roleRepository.save(Role.builder()
                .project(project)
                .name("Propietario")
                .colorHex("#8b5cf6")
                .canViewChannels(true)
                .canSendMessages(true)
                .canManageProject(true)
                .canManageRoles(true)
                .canManageChannels(true)
                .canInvite(true)
                .build());

        roleRepository.save(Role.builder()
                .project(project)
                .name("Colaborador")
                .colorHex("#6366f1")
                .canViewChannels(true)
                .canSendMessages(true)
                .canManageProject(false)
                .canManageRoles(false)
                .canManageChannels(false)
                .canInvite(true)
                .build());

        roleRepository.save(Role.builder()
                .project(project)
                .name("Espectador")
                .colorHex("#94a3b8")
                .canViewChannels(true)
                .canSendMessages(false)
                .canManageProject(false)
                .canManageRoles(false)
                .canManageChannels(false)
                .canInvite(false)
                .build());

        return ownerRole;
    }

    private void inicializarEstructuraBase(Project project, User owner) {
        Category general = categoryRepository.save(Category.builder()
                .project(project)
                .name("General")
                .position(0)
                .build());

        channelRepository.save(Channel.builder()
                .category(general)
                .name("general")
                .type(ChannelType.CHAT)
                .position(0)
                .isPrivate(false)
                .build());

        channelRepository.save(Channel.builder()
                .category(general)
                .name("bienvenida")
                .type(ChannelType.DOC)
                .position(1)
                .isPrivate(false)
                .build());

        Category planificacion = categoryRepository.save(Category.builder()
                .project(project)
                .name("Planificación")
                .position(1)
                .build());

        channelRepository.save(Channel.builder()
                .category(planificacion)
                .name("tareas")
                .type(ChannelType.TASKS)
                .position(0)
                .isPrivate(false)
                .build());

        Channel pizarra = channelRepository.save(Channel.builder()
                .category(planificacion)
                .name("pizarra")
                .type(ChannelType.CANVAS)
                .position(1)
                .isPrivate(false)
                .build());
        channelService.crearLienzoInicial(pizarra, owner);
    }

    private ProjectSummaryResponse toSummaryResponse(Project project, ProjectAccessContext access) {
        Long projectId = project.getId();
        return new ProjectSummaryResponse(
                projectId,
                project.getName(),
                project.getDescription(),
                project.getIconUrl(),
                project.getBannerUrl(),
                project.getPlanType(),
                project.getCompany() != null ? project.getCompany().getId() : null,
                project.getCompany() != null ? project.getCompany().getName() : null,
                project.getOwner().getId(),
                project.getOwner().getUsername(),
                projectMemberRepository.countByProjectId(projectId),
                channelRepository.countByCategoryProjectId(projectId),
                access.roleName(),
                access.canManageProject(),
                access.canManageChannels(),
                project.getCreatedAt());
    }

    private ProjectHubResponse toHubResponse(ProjectAccessContext access) {
        Project project = access.project();
        Long projectId = project.getId();
        List<CategoryWithChannelsResponse> categories = categoryService.construirCategoriasConCanales(projectId, access);

        long visibleChannelsCount = categories.stream()
                .mapToLong(cat -> cat.channels().size())
                .sum();

        ProjectStatsResponse stats = new ProjectStatsResponse(
                projectMemberRepository.countByProjectId(projectId),
                visibleChannelsCount,
                noteRepository.countByChannelCategoryProjectId(projectId),
                taskRepository.countByChannelCategoryProjectId(projectId));

        return new ProjectHubResponse(
                projectId,
                project.getName(),
                project.getDescription(),
                project.getIconUrl(),
                project.getBannerUrl(),
                project.getPlanType(),
                project.getCompany() != null ? project.getCompany().getId() : null,
                project.getCompany() != null ? project.getCompany().getName() : null,
                project.getOwner().getId(),
                project.getOwner().getUsername(),
                access.roleName(),
                access.canManageProject(),
                access.canManageChannels(),
                access.canManageRoles(),
                access.canInvite(),
                project.getCreatedAt(),
                stats,
                categories);
    }

    private String normalizarOpcional(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
