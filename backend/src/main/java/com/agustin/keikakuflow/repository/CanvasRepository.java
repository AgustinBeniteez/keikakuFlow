package com.agustin.keikakuflow.repository;

import com.agustin.keikakuflow.entity.Canvas;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.Optional;

@Repository
public interface CanvasRepository extends JpaRepository<Canvas, Long> {

    Optional<Canvas> findByChannelId(Long channelId);

    void deleteByChannelId(Long channelId);

    void deleteByChannelIdIn(Collection<Long> channelIds);
}
