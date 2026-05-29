package com.vote.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;

@Entity
@Table(name = "vote_topic")
public class VoteTopic {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false, length = 200)
  private String title;

  @Column(name = "option_a_name", nullable = false, length = 100)
  private String optionAName;

  @Column(name = "option_a_image", length = 500)
  private String optionAImage;

  @Column(name = "option_b_name", nullable = false, length = 100)
  private String optionBName;

  @Column(name = "option_b_image", length = 500)
  private String optionBImage;

  @Column(name = "vote_a_count", nullable = false)
  private int voteACount;

  @Column(name = "vote_b_count", nullable = false)
  private int voteBCount;

  @Column(name = "show_on_frontend", nullable = false)
  private boolean showOnFrontend;

  @Column(nullable = false, length = 20)
  private String status = "inactive";

  private LocalDateTime startTime;
  private LocalDateTime endTime;
  private LocalDateTime createdAt;
  private LocalDateTime updatedAt;

  public Long getId() { return id; }
  public void setId(Long id) { this.id = id; }
  public String getTitle() { return title; }
  public void setTitle(String title) { this.title = title; }
  public String getOptionAName() { return optionAName; }
  public void setOptionAName(String optionAName) { this.optionAName = optionAName; }
  public String getOptionAImage() { return optionAImage; }
  public void setOptionAImage(String optionAImage) { this.optionAImage = optionAImage; }
  public String getOptionBName() { return optionBName; }
  public void setOptionBName(String optionBName) { this.optionBName = optionBName; }
  public String getOptionBImage() { return optionBImage; }
  public void setOptionBImage(String optionBImage) { this.optionBImage = optionBImage; }
  public int getVoteACount() { return voteACount; }
  public void setVoteACount(int voteACount) { this.voteACount = voteACount; }
  public int getVoteBCount() { return voteBCount; }
  public void setVoteBCount(int voteBCount) { this.voteBCount = voteBCount; }
  public boolean isShowOnFrontend() { return showOnFrontend; }
  public void setShowOnFrontend(boolean showOnFrontend) { this.showOnFrontend = showOnFrontend; }
  public String getStatus() { return status; }
  public void setStatus(String status) { this.status = status; }
  public LocalDateTime getStartTime() { return startTime; }
  public void setStartTime(LocalDateTime startTime) { this.startTime = startTime; }
  public LocalDateTime getEndTime() { return endTime; }
  public void setEndTime(LocalDateTime endTime) { this.endTime = endTime; }
  public LocalDateTime getCreatedAt() { return createdAt; }
  public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
  public LocalDateTime getUpdatedAt() { return updatedAt; }
  public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
