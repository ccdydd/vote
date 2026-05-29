package com.vote.repository;

import com.vote.model.VoteRecord;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VoteRecordRepository extends JpaRepository<VoteRecord, Long> {
  Optional<VoteRecord> findByTopicIdAndOpenid(Long topicId, String openid);
  List<VoteRecord> findByTopicIdOrderByCreatedAtDesc(Long topicId);
  void deleteByTopicId(Long topicId);
}
