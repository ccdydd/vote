package com.vote.service;

import com.vote.config.VoteProperties;
import jakarta.annotation.PostConstruct;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class UploadService {
  private static final Set<String> ALLOWED_TYPES = Set.of("image/png", "image/jpeg", "image/gif", "image/webp", "image/svg+xml");
  private final VoteProperties properties;

  public UploadService(VoteProperties properties) {
    this.properties = properties;
  }

  @PostConstruct
  public void init() throws IOException {
    Files.createDirectories(uploadRoot());
    writePlaceholder("placeholder-a.svg", "#315f72", "A");
    writePlaceholder("placeholder-b.svg", "#9b3d2c", "B");
  }

  public Map<String, String> save(MultipartFile file) throws IOException {
    if (file == null || file.isEmpty()) {
      throw new IllegalArgumentException("file is required");
    }
    String contentType = file.getContentType() == null ? "" : file.getContentType().toLowerCase();
    if (!ALLOWED_TYPES.contains(contentType)) {
      throw new IllegalArgumentException("Unsupported image type");
    }
    String ext = extension(file.getOriginalFilename(), contentType);
    String fileName = System.currentTimeMillis() + "-" + UUID.randomUUID().toString().replace("-", "") + ext;
    Path target = uploadRoot().resolve(fileName).normalize();
    Files.copy(file.getInputStream(), target);
    return Map.of("url", "/uploads/" + fileName);
  }

  private Path uploadRoot() {
    return Path.of(properties.getUploadDir()).toAbsolutePath().normalize();
  }

  private String extension(String fileName, String contentType) {
    if (fileName != null && fileName.contains(".")) {
      String ext = fileName.substring(fileName.lastIndexOf(".")).toLowerCase();
      if (ext.matches("\\.(png|jpg|jpeg|gif|webp|svg)")) return ext;
    }
    return switch (contentType) {
      case "image/png" -> ".png";
      case "image/gif" -> ".gif";
      case "image/webp" -> ".webp";
      case "image/svg+xml" -> ".svg";
      default -> ".jpg";
    };
  }

  private void writePlaceholder(String name, String color, String letter) throws IOException {
    Path target = uploadRoot().resolve(name);
    if (Files.exists(target)) return;
    String svg = """
        <svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
          <rect width="800" height="600" fill="%s"/>
          <circle cx="400" cy="300" r="150" fill="#f7edd6"/>
          <text x="400" y="330" text-anchor="middle" font-family="Arial, sans-serif" font-size="96" font-weight="700" fill="#3d2818">%s</text>
        </svg>
        """.formatted(color, letter);
    Files.writeString(target, svg, StandardCharsets.UTF_8);
  }
}
