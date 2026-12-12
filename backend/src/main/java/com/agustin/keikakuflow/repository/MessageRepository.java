package com.agustin.keikakuflow.repository;

import com.agustin.keikakuflow.entity.Message;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;

@Repository
public interface MessageRepository extends JpaRepository<Message, Long> {

    void deleteByChannelId(Long channelId);

    void deleteByChannelIdIn(Collection<Long> channelIds);
}
