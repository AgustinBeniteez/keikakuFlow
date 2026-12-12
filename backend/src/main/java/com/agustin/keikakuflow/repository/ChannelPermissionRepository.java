package com.agustin.keikakuflow.repository;

import com.agustin.keikakuflow.entity.ChannelPermission;
import com.agustin.keikakuflow.entity.ChannelPermissionId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface ChannelPermissionRepository extends JpaRepository<ChannelPermission, ChannelPermissionId> {

    List<ChannelPermission> findByChannelId(Long channelId);

    List<ChannelPermission> findByChannelIdInAndRoleId(Collection<Long> channelIds, Long roleId);

    Optional<ChannelPermission> findByChannelIdAndRoleId(Long channelId, Long roleId);

    void deleteByChannelId(Long channelId);

    void deleteByChannelIdIn(Collection<Long> channelIds);
}
