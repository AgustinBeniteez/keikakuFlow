package com.agustin.keikakuflow.repository;

import com.agustin.keikakuflow.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectRepository extends JpaRepository<Project, Long> {

    @Query("""
            SELECT DISTINCT p
            FROM Project p
            LEFT JOIN FETCH p.company
            JOIN FETCH p.owner
            WHERE p.owner.id = :userId
               OR EXISTS (
                   SELECT 1 FROM ProjectMember pm
                   WHERE pm.project.id = p.id AND pm.user.id = :userId
               )
               OR (
                   p.company IS NOT NULL AND EXISTS (
                       SELECT 1 FROM CompanyMember cm
                       WHERE cm.company.id = p.company.id
                         AND cm.user.id = :userId
                         AND cm.role IN (
                             com.agustin.keikakuflow.entity.enums.CompanyRole.OWNER,
                             com.agustin.keikakuflow.entity.enums.CompanyRole.MANAGER
                         )
                   )
               )
            ORDER BY p.createdAt DESC, p.id DESC
            """)
    List<Project> findAccessibleByUserId(@Param("userId") Long userId);

    long countByOwnerIdAndCompanyIsNull(Long ownerId);
}
