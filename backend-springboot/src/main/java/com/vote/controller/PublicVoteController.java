package com.vote.controller;

import com.vote.dto.ApiMessage;
import com.vote.dto.SubmitVoteRequest;
import com.vote.dto.VoteDto;
import com.vote.service.VoteService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/vote")
public class PublicVoteController {
  private final VoteService voteService;

  public PublicVoteController(VoteService voteService) {
    this.voteService = voteService;
  }

  @GetMapping("/current")
  public VoteDto current(@RequestHeader(value = "x-openid", defaultValue = "demo-openid") String openid) {
    return voteService.current(openid);
  }

  @GetMapping("/history")
  public List<VoteDto> history(
      @RequestParam(value = "keyword", defaultValue = "") String keyword,
      @RequestHeader(value = "x-openid", defaultValue = "demo-openid") String openid) {
    return voteService.history(keyword, openid);
  }

  @GetMapping("/{id}")
  public VoteDto get(@PathVariable Long id, @RequestHeader(value = "x-openid", defaultValue = "demo-openid") String openid) {
    return voteService.get(id, openid);
  }

  @PostMapping("/submit")
  public ApiMessage submit(
      @RequestHeader(value = "x-openid", defaultValue = "demo-openid") String openid,
      @Valid @RequestBody SubmitVoteRequest request) {
    return voteService.submit(openid, request);
  }
}
