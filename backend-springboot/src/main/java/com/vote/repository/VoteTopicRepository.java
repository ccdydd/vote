package com.vote.repository;

import com.vote.model.VoteTopic;
import jakarta.persistence.LockModeType;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface VoteTopicRepository extends JpaRepository<VoteTopic, Long> {
  List<VoteTopic> findByTitleContainingIgnoreCaseOrderByIdDesc(String keyword);

  @Query("""
      select t from VoteTopic t
      where t.status = 'active'
        and (t.startTime is null or t.startTime <= :now)
        and (t.endTime is null or t.endTime >= :now)
      order by t.id desc
      """)
  List<VoteTopic> findActiveTopics(@Param("now") LocalDateTime now);

  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("select t from VoteTopic t where t.id = :id")
  Optional<VoteTopic> findByIdForUpdate(@Param("id") Long id);
}
