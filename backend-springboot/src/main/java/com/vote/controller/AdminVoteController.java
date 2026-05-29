package com.vote.controller;

import com.vote.dto.AdminResultDto;
import com.vote.dto.CreateVoteRequest;
import com.vote.dto.UpdateVoteRequest;
import com.vote.dto.VoteDto;
import com.vote.service.UploadService;
import com.vote.service.VoteService;
import jakarta.validation.Valid;
import java.io.IOException;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/admin")
public class AdminVoteController {
  private final VoteService voteService;
  private final UploadService uploadService;

  public AdminVoteController(VoteService voteService, UploadService uploadService) {
    this.voteService = voteService;
    this.uploadService = uploadService;
  }

  @GetMapping("/vote/list")
  public List<VoteDto> list() {
    return voteService.adminList();
  }

  @GetMapping("/vote/result/{id}")
  public AdminResultDto result(@PathVariable Long id) {
    return voteService.adminResult(id);
  }

  @PostMapping("/vote/create")
  public VoteDto create(@Valid @RequestBody CreateVoteRequest request) {
    return voteService.create(request);
  }

  @PutMapping("/vote/{id}")
  public VoteDto update(@PathVariable Long id, @RequestBody UpdateVoteRequest request) {
    return voteService.update(id, request);
  }

  @DeleteMapping("/vote/{id}")
  public Map<String, String> delete(@PathVariable Long id) {
    voteService.delete(id);
    return Map.of("message", "Deleted");
  }

  @PostMapping("/upload")
  public Map<String, String> upload(@RequestParam("file") MultipartFile file) throws IOException {
    return uploadService.save(file);
  }
}
