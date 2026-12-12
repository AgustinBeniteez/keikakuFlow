package com.agustin.keikakuflow.repository;

import com.agustin.keikakuflow.entity.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RoleRepository extends JpaRepository<Role, Long> {

    List<Role> findByProjectIdOrderByIdAsc(Long projectId);

    Optional<Role> findByProjectIdAndNameIgnoreCase(Long projectId, String name);

    void deleteByProjectId(Long projectId);
}
