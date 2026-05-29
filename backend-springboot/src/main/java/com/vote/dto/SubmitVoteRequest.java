package com.vote.dto;

import jakarta.validation.constraints.NotNull;

public class SubmitVoteRequest {
  @NotNull
  private Long topicId;
  private String choice;

  public Long getTopicId() { return topicId; }
  public void setTopicId(Long topicId) { this.topicId = topicId; }
  public String getChoice() { return choice; }
  public void setChoice(String choice) { this.choice = choice; }
}
