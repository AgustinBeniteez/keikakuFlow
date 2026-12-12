package com.agustin.keikakuflow.repository;

import com.agustin.keikakuflow.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {

    List<Category> findByProjectIdOrderByPositionAscIdAsc(Long projectId);

    Optional<Category> findByIdAndProjectId(Long id, Long projectId);

    boolean existsByProjectIdAndNameIgnoreCase(Long projectId, String name);

    void deleteByProjectId(Long projectId);
}
