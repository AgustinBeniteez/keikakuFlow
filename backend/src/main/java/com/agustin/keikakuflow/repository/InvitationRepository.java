package com.agustin.keikakuflow.repository;

import com.agustin.keikakuflow.entity.Invitation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface InvitationRepository extends JpaRepository<Invitation, Long> {

    void deleteByProjectId(Long projectId);
}
