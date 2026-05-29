package com.vote.service;

import com.vote.dto.AdminResultDto;
import com.vote.dto.ApiMessage;
import com.vote.dto.CreateVoteRequest;
import com.vote.dto.OptionDto;
import com.vote.dto.SubmitVoteRequest;
import com.vote.dto.UpdateVoteRequest;
import com.vote.dto.VoteDto;
import com.vote.dto.VoteRecordDto;
import com.vote.model.AppSetting;
import com.vote.model.VoteRecord;
import com.vote.model.VoteTopic;
import com.vote.repository.AppSettingRepository;
import com.vote.repository.VoteRecordRepository;
import com.vote.repository.VoteTopicRepository;
import jakarta.persistence.EntityNotFoundException;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class VoteService {
  private static final String FRONTEND_TOPIC_ID = "frontend_topic_id";
  private final VoteTopicRepository topicRepository;
  private final VoteRecordRepository recordRepository;
  private final AppSettingRepository settingRepository;

  public VoteService(VoteTopicRepository topicRepository, VoteRecordRepository recordRepository, AppSettingRepository settingRepository) {
    this.topicRepository = topicRepository;
    this.recordRepository = recordRepository;
    this.settingRepository = settingRepository;
  }

  public VoteDto current(String openid) {
    VoteTopic topic = getFrontendTopic()
        .orElseGet(() -> topicRepository.findActiveTopics(LocalDateTime.now()).stream().findFirst()
            .orElseThrow(() -> new EntityNotFoundException("No active vote")));
    return toDto(topic, openid);
  }

  public VoteDto get(Long id, String openid) {
    return toDto(findTopic(id), openid);
  }

  public List<VoteDto> history(String keyword, String openid) {
    String q = keyword == null ? "" : keyword.trim();
    List<VoteTopic> topics = q.isEmpty()
        ? topicRepository.findAll().stream().sorted((a, b) -> Long.compare(b.getId(), a.getId())).toList()
        : topicRepository.findByTitleContainingIgnoreCaseOrderByIdDesc(q);
    return topics.stream().map(topic -> toDto(topic, openid)).toList();
  }

  @Transactional
  public ApiMessage submit(String openid, SubmitVoteRequest request) {
    String choice = request.getChoice() == null ? "" : request.getChoice().trim().toUpperCase();
    if (!choice.equals("A") && !choice.equals("B")) {
      throw new IllegalArgumentException("choice must be A or B");
    }
    VoteTopic topic = topicRepository.findByIdForUpdate(request.getTopicId())
        .orElseThrow(() -> new EntityNotFoundException("Vote not found"));
    if (!canVote(topic)) {
      throw new IllegalStateException("Vote is not active");
    }
    if (recordRepository.findByTopicIdAndOpenid(topic.getId(), openid).isPresent()) {
      return new ApiMessage("Already voted", toDto(topic, openid));
    }

    VoteRecord record = new VoteRecord();
    record.setTopicId(topic.getId());
    record.setOpenid(openid);
    record.setChoice(choice);
    record.setCreatedAt(LocalDateTime.now());
    try {
      recordRepository.save(record);
    } catch (DataIntegrityViolationException duplicate) {
      return new ApiMessage("Already voted", toDto(topic, openid));
    }
    if (choice.equals("A")) {
      topic.setVoteACount(topic.getVoteACount() + 1);
    } else {
      topic.setVoteBCount(topic.getVoteBCount() + 1);
    }
    topic.setUpdatedAt(LocalDateTime.now());
    topicRepository.save(topic);
    return new ApiMessage("Vote submitted", toDto(topic, openid));
  }

  public List<VoteDto> adminList() {
    return topicRepository.findAll().stream()
        .sorted((a, b) -> Long.compare(b.getId(), a.getId()))
        .map(topic -> toDto(topic, ""))
        .toList();
  }

  public AdminResultDto adminResult(Long id) {
    VoteTopic topic = findTopic(id);
    List<VoteRecordDto> records = recordRepository.findByTopicIdOrderByCreatedAtDesc(id).stream()
        .map(record -> new VoteRecordDto(record.getId(), record.getTopicId(), record.getOpenid(), record.getChoice(), record.getCreatedAt()))
        .toList();
    return new AdminResultDto(toDto(topic, ""), records);
  }

  @Transactional
  public VoteDto create(CreateVoteRequest request) {
    VoteTopic topic = new VoteTopic();
    topic.setTitle(request.getTitle().trim());
    topic.setOptionAName(request.getOptionAName().trim());
    topic.setOptionAImage(blankToDefault(request.getOptionAImage(), "/uploads/placeholder-a.svg"));
    topic.setOptionBName(request.getOptionBName().trim());
    topic.setOptionBImage(blankToDefault(request.getOptionBImage(), "/uploads/placeholder-b.svg"));
    topic.setStatus(normalizeStatus(request.getStatus()));
    topic.setStartTime(request.getStartTime() == null ? LocalDateTime.now() : request.getStartTime());
    topic.setEndTime(request.getEndTime());
    topic.setCreatedAt(LocalDateTime.now());
    topic.setUpdatedAt(LocalDateTime.now());
    return toDto(topicRepository.save(topic), "");
  }

  @Transactional
  public VoteDto update(Long id, UpdateVoteRequest request) {
    VoteTopic topic = findTopic(id);
    if (request.getTitle() != null) topic.setTitle(request.getTitle());
    if (request.getOptionAName() != null) topic.setOptionAName(request.getOptionAName());
    if (request.getOptionAImage() != null) topic.setOptionAImage(request.getOptionAImage());
    if (request.getOptionBName() != null) topic.setOptionBName(request.getOptionBName());
    if (request.getOptionBImage() != null) topic.setOptionBImage(request.getOptionBImage());
    if (request.getStatus() != null) topic.setStatus(normalizeStatus(request.getStatus()));
    if (request.getStartTime() != null) topic.setStartTime(request.getStartTime());
    if (request.getEndTime() != null) topic.setEndTime(request.getEndTime());
    if (Boolean.TRUE.equals(request.getShowOnFrontend())) {
      setFrontendTopic(id);
    }
    topic.setUpdatedAt(LocalDateTime.now());
    return toDto(topicRepository.save(topic), "");
  }

  @Transactional
  public void delete(Long id) {
    if (!topicRepository.existsById(id)) {
      throw new EntityNotFoundException("Vote not found");
    }
    recordRepository.deleteByTopicId(id);
    topicRepository.deleteById(id);
    getFrontendTopicId().filter(value -> value.equals(id)).ifPresent(value -> settingRepository.deleteById(FRONTEND_TOPIC_ID));
  }

  private java.util.Optional<VoteTopic> getFrontendTopic() {
    return getFrontendTopicId().flatMap(topicRepository::findById);
  }

  private java.util.Optional<Long> getFrontendTopicId() {
    return settingRepository.findById(FRONTEND_TOPIC_ID).map(AppSetting::getValue).map(Long::valueOf);
  }

  private void setFrontendTopic(Long id) {
    topicRepository.findAll().forEach(topic -> {
      topic.setShowOnFrontend(topic.getId().equals(id));
      topicRepository.save(topic);
    });
    settingRepository.save(new AppSetting(FRONTEND_TOPIC_ID, String.valueOf(id)));
  }

  private VoteTopic findTopic(Long id) {
    return topicRepository.findById(id).orElseThrow(() -> new EntityNotFoundException("Vote not found"));
  }

  private VoteDto toDto(VoteTopic topic, String openid) {
    int total = topic.getVoteACount() + topic.getVoteBCount();
    int percentA = total == 0 ? 50 : Math.round((topic.getVoteACount() * 100f) / total);
    int percentB = 100 - percentA;
    VoteRecord record = (openid == null || openid.isBlank())
        ? null
        : recordRepository.findByTopicIdAndOpenid(topic.getId(), openid).orElse(null);
    return new VoteDto(
        topic.getId(),
        topic.getTitle(),
        topic.getStatus(),
        canVote(topic),
        topic.isShowOnFrontend(),
        topic.getStartTime(),
        topic.getEndTime(),
        topic.getCreatedAt(),
        new OptionDto(topic.getOptionAName(), topic.getOptionAImage(), topic.getVoteACount(), percentA),
        new OptionDto(topic.getOptionBName(), topic.getOptionBImage(), topic.getVoteBCount(), percentB),
        total,
        record != null,
        record == null ? null : record.getChoice()
    );
  }

  private boolean canVote(VoteTopic topic) {
    LocalDateTime now = LocalDateTime.now();
    boolean started = topic.getStartTime() == null || !topic.getStartTime().isAfter(now);
    boolean notEnded = topic.getEndTime() == null || !topic.getEndTime().isBefore(now);
    return "active".equals(topic.getStatus()) && started && notEnded;
  }

  private String normalizeStatus(String status) {
    return "active".equals(status) ? "active" : "inactive";
  }

  private String blankToDefault(String value, String defaultValue) {
    return value == null || value.isBlank() ? defaultValue : value;
  }
}
