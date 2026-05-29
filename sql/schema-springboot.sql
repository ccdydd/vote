CREATE TABLE vote_topic (
  id BIGINT NOT NULL AUTO_INCREMENT,
  title VARCHAR(200) NOT NULL,
  option_a_name VARCHAR(100) NOT NULL,
  option_a_image VARCHAR(500),
  option_b_name VARCHAR(100) NOT NULL,
  option_b_image VARCHAR(500),
  vote_a_count INT NOT NULL DEFAULT 0,
  vote_b_count INT NOT NULL DEFAULT 0,
  show_on_frontend BIT NOT NULL DEFAULT 0,
  status VARCHAR(20) NOT NULL DEFAULT 'inactive',
  start_time DATETIME(6),
  end_time DATETIME(6),
  created_at DATETIME(6),
  updated_at DATETIME(6),
  PRIMARY KEY (id),
  KEY idx_vote_topic_status_time (status, start_time, end_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE vote_record (
  id BIGINT NOT NULL AUTO_INCREMENT,
  topic_id BIGINT NOT NULL,
  openid VARCHAR(128) NOT NULL,
  choice VARCHAR(1) NOT NULL,
  created_at DATETIME(6),
  PRIMARY KEY (id),
  UNIQUE KEY uniq_topic_openid (topic_id, openid),
  KEY idx_vote_record_topic (topic_id),
  KEY idx_vote_record_openid (openid)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE app_setting (
  setting_key VARCHAR(100) NOT NULL,
  setting_value VARCHAR(500),
  PRIMARY KEY (setting_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
