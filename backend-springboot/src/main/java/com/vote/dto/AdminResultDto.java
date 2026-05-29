package com.vote.dto;

import java.util.List;

public record AdminResultDto(VoteDto topic, List<VoteRecordDto> records) {}
