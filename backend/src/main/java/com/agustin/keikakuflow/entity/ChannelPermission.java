package com.agustin.keikakuflow.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "channel_permissions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class ChannelPermission {

    @EmbeddedId
    @EqualsAndHashCode.Include
    private ChannelPermissionId id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @MapsId("channelId")
    @JoinColumn(name = "channel_id", nullable = false)
    private Channel channel;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @MapsId("roleId")
    @JoinColumn(name = "role_id", nullable = false)
    private Role role;

    @Column(name = "can_view", nullable = false)
    @Builder.Default
    private Boolean canView = true;

    @Column(name = "can_write", nullable = false)
    @Builder.Default
    private Boolean canWrite = true;
}
