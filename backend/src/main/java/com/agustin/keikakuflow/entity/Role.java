package com.agustin.keikakuflow.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "roles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class Role {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @EqualsAndHashCode.Include
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @Column(nullable = false, length = 50)
    private String name;

    @Column(name = "color_hex", nullable = false, length = 7)
    @Builder.Default
    private String colorHex = "#6366f1";

    @Column(name = "can_view_channels", nullable = false)
    @Builder.Default
    private Boolean canViewChannels = true;

    @Column(name = "can_send_messages", nullable = false)
    @Builder.Default
    private Boolean canSendMessages = true;

    @Column(name = "can_manage_project", nullable = false)
    @Builder.Default
    private Boolean canManageProject = false;

    @Column(name = "can_manage_roles", nullable = false)
    @Builder.Default
    private Boolean canManageRoles = false;

    @Column(name = "can_manage_channels", nullable = false)
    @Builder.Default
    private Boolean canManageChannels = false;

    @Column(name = "can_invite", nullable = false)
    @Builder.Default
    private Boolean canInvite = true;
}
