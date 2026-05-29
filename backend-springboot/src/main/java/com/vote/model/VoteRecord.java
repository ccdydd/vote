package com.vote.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "vote_record",
    uniqueConstraints = @UniqueConstraint(name = "uniq_topic_openid", columnNames = {"topic_id", "openid"})
)
public class VoteRecord {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(name = "topic_id", nullable = false)
  private Long topicId;

  @Column(nullable = false, length = 128)
  private String openid;

  @Column(nullable = false, length = 1)
  private String choice;

  private LocalDateTime createdAt;

  public Long getId() { return id; }
  public void setId(Long id) { this.id = id; }
  public Long getTopicId() { return topicId; }
  public void setTopicId(Long topicId) { this.topicId = topicId; }
  public String getOpenid() { return openid; }
  public void setOpenid(String openid) { this.openid = openid; }
  public String getChoice() { return choice; }
  public void setChoice(String choice) { this.choice = choice; }
  public LocalDateTime getCreatedAt() { return createdAt; }
  public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
