package com.agustin.keikakuflow.repository;

import com.agustin.keikakuflow.entity.CompanyMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CompanyMemberRepository extends JpaRepository<CompanyMember, Long> {

    Optional<CompanyMember> findByCompanyIdAndUserId(Long companyId, Long userId);
}
