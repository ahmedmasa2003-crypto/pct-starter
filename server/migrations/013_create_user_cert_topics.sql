-- Which topics a student has ticked, per tracked certification.
CREATE TABLE user_cert_topics (
  user_cert_id INT UNSIGNED NOT NULL,
  topic_id INT UNSIGNED NOT NULL,
  completed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_cert_id, topic_id),
  CONSTRAINT fk_user_cert_topics_user_cert FOREIGN KEY (user_cert_id) REFERENCES user_certs(id) ON DELETE CASCADE,
  CONSTRAINT fk_user_cert_topics_topic FOREIGN KEY (topic_id) REFERENCES cert_topics(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
