package com.agustin.keikakuflow.repository;

import com.agustin.keikakuflow.entity.Channel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ChannelRepository extends JpaRepository<Channel, Long> {

    List<Channel> findByCategoryIdOrderByPositionAscIdAsc(Long categoryId);

    @Query("""
            SELECT c
            FROM Channel c
            JOIN FETCH c.category cat
            WHERE cat.project.id = :projectId
            ORDER BY cat.position ASC, cat.id ASC, c.position ASC, c.id ASC
            """)
    List<Channel> findByProjectIdOrdered(@Param("projectId") Long projectId);

    @Query("""
            SELECT c
            FROM Channel c
            JOIN FETCH c.category cat
            WHERE c.id = :channelId AND cat.project.id = :projectId
            """)
    Optional<Channel> findByIdAndProjectId(@Param("channelId") Long channelId, @Param("projectId") Long projectId);

    boolean existsByCategoryIdAndNameIgnoreCase(Long categoryId, String name);

    long countByCategoryProjectId(Long projectId);
}
