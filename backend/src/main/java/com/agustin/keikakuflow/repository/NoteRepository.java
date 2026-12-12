package com.agustin.keikakuflow.repository;

import com.agustin.keikakuflow.entity.Note;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;

@Repository
public interface NoteRepository extends JpaRepository<Note, Long> {

    List<Note> findByChannelId(Long channelId);

    List<Note> findByChannelIdIn(Collection<Long> channelIds);

    long countByChannelCategoryProjectId(Long projectId);

    void deleteByChannelId(Long channelId);

    void deleteByChannelIdIn(Collection<Long> channelIds);
}
