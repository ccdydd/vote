package com.vote.dto;

import java.time.LocalDateTime;

public record VoteDto(
    Long id,
    String title,
    String status,
    boolean canVote,
    boolean showOnFrontend,
    LocalDateTime startTime,
    LocalDateTime endTime,
    LocalDateTime createdAt,
    OptionDto optionA,
    OptionDto optionB,
    int total,
    boolean hasVoted,
    String userChoice
) {}
