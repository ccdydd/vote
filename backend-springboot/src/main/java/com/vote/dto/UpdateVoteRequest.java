package com.vote.dto;

import java.time.LocalDateTime;

public class UpdateVoteRequest {
  private String title;
  private String optionAName;
  private String optionAImage;
  private String optionBName;
  private String optionBImage;
  private LocalDateTime startTime;
  private LocalDateTime endTime;
  private String status;
  private Boolean showOnFrontend;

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
  public LocalDateTime getStartTime() { return startTime; }
  public void setStartTime(LocalDateTime startTime) { this.startTime = startTime; }
  public LocalDateTime getEndTime() { return endTime; }
  public void setEndTime(LocalDateTime endTime) { this.endTime = endTime; }
  public String getStatus() { return status; }
  public void setStatus(String status) { this.status = status; }
  public Boolean getShowOnFrontend() { return showOnFrontend; }
  public void setShowOnFrontend(Boolean showOnFrontend) { this.showOnFrontend = showOnFrontend; }
}
