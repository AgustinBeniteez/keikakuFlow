package com.agustin.keikakuflow.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.OffsetDateTime;

@Entity
@Table(
    name = "user_settings",
    indexes = {
        @Index(name = "idx_user_settings_user", columnList = "user_id")
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class UserSettings {

    public static final String DEFAULT_SHORTCUTS_JSON =
            "{\"search\":{\"key\":\"k\",\"ctrl\":true},\"newNote\":{\"key\":\"n\",\"ctrl\":true,\"alt\":true},\"newSprint\":{\"key\":\"n\",\"ctrl\":true}}";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @EqualsAndHashCode.Include
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "theme_preference", nullable = false, length = 16)
    @Builder.Default
    private String themePreference = "system";

    @Column(nullable = false, length = 10)
    @Builder.Default
    private String language = "es";

    @Column(name = "shortcuts_json", nullable = false, columnDefinition = "TEXT")
    @Builder.Default
    private String shortcutsJson = DEFAULT_SHORTCUTS_JSON;

    @Column(name = "notify_mentions", nullable = false)
    @Builder.Default
    private Boolean notifyMentions = true;

    @Column(name = "notify_tasks", nullable = false)
    @Builder.Default
    private Boolean notifyTasks = true;

    @Column(name = "notify_digest", nullable = false)
    @Builder.Default
    private Boolean notifyDigest = false;

    @Column(name = "show_online_status", nullable = false)
    @Builder.Default
    private Boolean showOnlineStatus = true;

    @Column(name = "public_profile_in_spaces", nullable = false)
    @Builder.Default
    private Boolean publicProfileInSpaces = true;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt;
}
