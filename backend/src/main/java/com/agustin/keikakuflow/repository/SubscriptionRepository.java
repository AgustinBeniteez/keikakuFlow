package com.agustin.keikakuflow.repository;

import com.agustin.keikakuflow.entity.Subscription;
import com.agustin.keikakuflow.entity.enums.SubscriptionStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SubscriptionRepository extends JpaRepository<Subscription, Long> {

    List<Subscription> findByUserIdOrderByStartDateDesc(Long userId);

    List<Subscription> findByUserIdAndStatusOrderByStartDateDesc(Long userId, SubscriptionStatus status);

    boolean existsByUserIdAndStatus(Long userId, SubscriptionStatus status);

    List<Subscription> findByProjectId(Long projectId);
}
