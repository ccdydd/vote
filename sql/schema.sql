CREATE TABLE vote_topic (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '投票 ID',
  title VARCHAR(200) NOT NULL COMMENT '投票标题',
  option_a_name VARCHAR(100) NOT NULL COMMENT '选项 A 名称',
  option_a_image VARCHAR(500) DEFAULT '' COMMENT '选项 A 图片',
  option_b_name VARCHAR(100) NOT NULL COMMENT '选项 B 名称',
  option_b_image VARCHAR(500) DEFAULT '' COMMENT '选项 B 图片',
  vote_a_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'A 票数',
  vote_b_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'B 票数',
  show_on_frontend TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否展示到小程序前端',
  status ENUM('active', 'inactive') NOT NULL DEFAULT 'inactive' COMMENT '状态',
  start_time DATETIME DEFAULT NULL COMMENT '开始时间',
  end_time DATETIME DEFAULT NULL COMMENT '结束时间',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (id),
  KEY idx_status_time (status, start_time, end_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='投票主题表';

CREATE TABLE vote_record (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '记录 ID',
  topic_id BIGINT UNSIGNED NOT NULL COMMENT '投票 ID',
  openid VARCHAR(128) NOT NULL COMMENT '微信用户 openid',
  choice ENUM('A', 'B') NOT NULL COMMENT 'A 或 B',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '投票时间',
  PRIMARY KEY (id),
  UNIQUE KEY uniq_topic_openid (topic_id, openid),
  KEY idx_openid (openid),
  CONSTRAINT fk_vote_record_topic
    FOREIGN KEY (topic_id) REFERENCES vote_topic (id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='投票记录表';
