package com.agustin.keikakuflow.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.*;

import java.io.Serializable;

@Embeddable
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode
public class ChannelPermissionId implements Serializable {

    @Column(name = "channel_id")
    private Long channelId;

    @Column(name = "role_id")
    private Long roleId;
}
