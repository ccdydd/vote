package com.vote.dto;

import java.time.LocalDateTime;

public record VoteRecordDto(Long id, Long topicId, String openid, String choice, LocalDateTime createdAt) {}
