package com.agustin.keikakuflow.entity;

import com.agustin.keikakuflow.entity.enums.ChannelType;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
    name = "channels",
    indexes = {
        @Index(name = "idx_channels_category", columnList = "category_id")
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class Channel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @EqualsAndHashCode.Include
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    @Column(nullable = false, length = 50)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ChannelType type;

    @Column(nullable = false)
    @Builder.Default
    private Integer position = 0;

    @Column(name = "is_private", nullable = false)
    @Builder.Default
    private Boolean isPrivate = false;
}
