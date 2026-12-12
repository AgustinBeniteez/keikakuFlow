package com.agustin.keikakuflow.repository;

import com.agustin.keikakuflow.entity.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {

    long countByChannelCategoryProjectId(Long projectId);

    void deleteByChannelId(Long channelId);

    void deleteByChannelIdIn(Collection<Long> channelIds);
}
