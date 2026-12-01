-- Every quiz / practice exam a student submits, so we can show their best
-- score and prove how a topic got ticked.
CREATE TABLE quiz_attempts (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_cert_id INT UNSIGNED NOT NULL,
  topic_id INT UNSIGNED NOT NULL,
  score INT UNSIGNED NOT NULL,
  total INT UNSIGNED NOT NULL,
  passed BOOLEAN NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_quiz_attempts_user_cert (user_cert_id, topic_id),
  CONSTRAINT fk_quiz_attempts_user_cert FOREIGN KEY (user_cert_id) REFERENCES user_certs(id) ON DELETE CASCADE,
  CONSTRAINT fk_quiz_attempts_topic FOREIGN KEY (topic_id) REFERENCES cert_topics(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
