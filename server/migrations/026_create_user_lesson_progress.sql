-- Per-student progress. completed_at is set when the lesson is completed;
-- best_percent is the best quiz score so far (retries allowed).
CREATE TABLE user_lesson_progress (
  user_cert_id INT UNSIGNED NOT NULL,
  lesson_id INT UNSIGNED NOT NULL,
  completed_at TIMESTAMP NULL,
  best_percent TINYINT UNSIGNED NULL,
  PRIMARY KEY (user_cert_id, lesson_id),
  CONSTRAINT fk_ulp_user_cert FOREIGN KEY (user_cert_id) REFERENCES user_certs(id) ON DELETE CASCADE,
  CONSTRAINT fk_ulp_lesson FOREIGN KEY (lesson_id) REFERENCES course_lessons(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
