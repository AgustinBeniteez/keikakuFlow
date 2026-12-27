package com.agustin.keikakuflow.service;

import com.agustin.keikakuflow.entity.*;
import com.agustin.keikakuflow.entity.enums.CompanyRole;
import com.agustin.keikakuflow.exception.AccesoDenegadoException;
import com.agustin.keikakuflow.exception.RecursoNoEncontradoException;
import com.agustin.keikakuflow.repository.ChannelPermissionRepository;
import com.agustin.keikakuflow.repository.CompanyMemberRepository;
import com.agustin.keikakuflow.repository.ProjectMemberRepository;
import com.agustin.keikakuflow.repository.ProjectRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

/**
 * Servicio centralizado de autorización y visibilidad de proyectos y canales por roles.
 */
@Service
@Transactional(readOnly = true)
public class ProjectAccessService {

    private final ProjectRepository projectRepository;
    private final ProjectMemberRepository projectMemberRepository;
    private final CompanyMemberRepository companyMemberRepository;
    private final ChannelPermissionRepository channelPermissionRepository;

    public ProjectAccessService(
            ProjectRepository projectRepository,
            ProjectMemberRepository projectMemberRepository,
            CompanyMemberRepository companyMemberRepository,
            ChannelPermissionRepository channelPermissionRepository) {
        this.projectRepository = projectRepository;
        this.projectMemberRepository = projectMemberRepository;
        this.companyMemberRepository = companyMemberRepository;
        this.channelPermissionRepository = channelPermissionRepository;
    }

    public record ProjectAccessContext(
            Project project,
            ProjectMember member,
            boolean isOwner,
            boolean isCompanyAdmin,
            String roleName,
            boolean canViewChannels,
            boolean canSendMessages,
            boolean canManageProject,
            boolean canManageRoles,
            boolean canManageChannels,
            boolean canInvite
    ) {
        public boolean hasFullChannelVisibility() {
            return isOwner || isCompanyAdmin || canManageChannels;
        }
    }

    public ProjectAccessContext requireMemberAccess(Long projectId, Long userId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RecursoNoEncontradoException(
                        "apiErrors.project.notFound",
                        "Proyecto no encontrado con id: " + projectId));
        return resolveAccess(project, userId);
    }

    public ProjectAccessContext resolveAccess(Project project, Long userId) {
        boolean isOwner = project.getOwner().getId().equals(userId);
        Optional<ProjectMember> memberOpt = projectMemberRepository.findByProjectIdAndUserId(project.getId(), userId);

        boolean isCompanyOwner = false;
        boolean isCompanyManager = false;
        if (project.getCompany() != null) {
            Optional<CompanyMember> companyMember = companyMemberRepository.findByCompanyIdAndUserId(
                    project.getCompany().getId(),
                    userId);
            if (companyMember.isPresent()) {
                CompanyRole companyRole = companyMember.get().getRole();
                isCompanyOwner = companyRole == CompanyRole.OWNER;
                isCompanyManager = companyRole == CompanyRole.MANAGER;
            }
        }

        boolean isCompanyAdmin = isCompanyOwner || isCompanyManager;
        if (!isOwner && !isCompanyAdmin && memberOpt.isEmpty()) {
            throw new AccesoDenegadoException(
                    "apiErrors.project.accessDenied",
                    "No tienes acceso a este proyecto");
        }

        ProjectMember member = memberOpt.orElse(null);
        Role role = member != null ? member.getRole() : null;

        boolean elevated = isOwner || isCompanyAdmin;
        String roleName;
        if (role != null) {
            roleName = role.getName();
        } else if (isOwner || isCompanyOwner) {
            roleName = "Propietario";
        } else {
            roleName = "Encargado";
        }

        return new ProjectAccessContext(
                project,
                member,
                isOwner || isCompanyOwner,
                isCompanyAdmin,
                roleName,
                elevated || Boolean.TRUE.equals(role.getCanViewChannels()),
                elevated || Boolean.TRUE.equals(role.getCanSendMessages()),
                elevated || Boolean.TRUE.equals(role.getCanManageProject()),
                elevated || Boolean.TRUE.equals(role.getCanManageRoles()),
                elevated || Boolean.TRUE.equals(role.getCanManageChannels()),
                elevated || Boolean.TRUE.equals(role.getCanInvite()));
    }

    public ProjectAccessContext requireManageProject(Long projectId, Long userId) {
        ProjectAccessContext access = requireMemberAccess(projectId, userId);
        if (!access.canManageProject()) {
            throw new AccesoDenegadoException(
                    "apiErrors.project.manageDenied",
                    "No tienes permisos para administrar este proyecto");
        }
        return access;
    }

    public ProjectAccessContext requireManageChannels(Long projectId, Long userId) {
        ProjectAccessContext access = requireMemberAccess(projectId, userId);
        if (!access.canManageChannels()) {
            throw new AccesoDenegadoException(
                    "apiErrors.channel.manageDenied",
                    "No tienes permisos para gestionar categorías o canales en este proyecto");
        }
        return access;
    }

    public ProjectAccessContext requireOwner(Long projectId, Long userId) {
        ProjectAccessContext access = requireMemberAccess(projectId, userId);
        if (!access.isOwner()) {
            throw new AccesoDenegadoException(
                    "apiErrors.project.ownerRequired",
                    "Solo el propietario del proyecto puede realizar esta acción");
        }
        return access;
    }

    public List<Channel> filterVisibleChannels(List<Channel> channels, ProjectAccessContext access) {
        if (channels.isEmpty() || access.hasFullChannelVisibility()) {
            return channels;
        }
        if (access.member() == null) {
            return List.of();
        }

        List<Long> channelIds = channels.stream().map(Channel::getId).toList();
        Long roleId = access.member().getRole().getId();
        Map<Long, ChannelPermission> permissionsByChannel = new HashMap<>();
        for (ChannelPermission perm : channelPermissionRepository.findByChannelIdInAndRoleId(channelIds, roleId)) {
            permissionsByChannel.put(perm.getChannel().getId(), perm);
        }

        List<Channel> visible = new ArrayList<>();
        for (Channel channel : channels) {
            if (isChannelVisible(channel, access, permissionsByChannel.get(channel.getId()))) {
                visible.add(channel);
            }
        }
        return visible;
    }

    public boolean canViewChannel(Channel channel, ProjectAccessContext access) {
        if (access.hasFullChannelVisibility()) {
            return true;
        }
        if (access.member() == null) {
            return false;
        }
        ChannelPermission override = channelPermissionRepository
                .findByChannelIdAndRoleId(channel.getId(), access.member().getRole().getId())
                .orElse(null);
        return isChannelVisible(channel, access, override);
    }

    public boolean canWriteChannel(Channel channel, ProjectAccessContext access) {
        if (!canViewChannel(channel, access)) {
            return false;
        }
        if (access.hasFullChannelVisibility()) {
            return true;
        }
        if (access.member() == null) {
            return false;
        }
        Optional<ChannelPermission> override = channelPermissionRepository
                .findByChannelIdAndRoleId(channel.getId(), access.member().getRole().getId());
        if (override.isPresent()) {
            return Boolean.TRUE.equals(override.get().getCanWrite());
        }
        return access.canSendMessages();
    }

    private boolean isChannelVisible(Channel channel, ProjectAccessContext access, ChannelPermission override) {
        if (override != null) {
            return Boolean.TRUE.equals(override.getCanView());
        }
        if (Boolean.TRUE.equals(channel.getIsPrivate())) {
            return false;
        }
        return access.canViewChannels();
    }
}
