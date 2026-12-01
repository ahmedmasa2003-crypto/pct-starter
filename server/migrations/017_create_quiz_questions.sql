-- Original practice questions (written by the PCT team, never real exam
-- questions). A topic that has questions is ticked by passing its quiz.
CREATE TABLE quiz_questions (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  topic_id INT UNSIGNED NOT NULL,
  question_order INT UNSIGNED NOT NULL,
  question_en TEXT NOT NULL,
  question_ar TEXT NOT NULL,
  -- JSON array of {"en": "...", "ar": "..."} answer options
  options_json JSON NOT NULL,
  correct_index TINYINT UNSIGNED NOT NULL,
  explanation_en TEXT NULL,
  explanation_ar TEXT NULL,
  UNIQUE KEY uq_quiz_questions_order (topic_id, question_order),
  CONSTRAINT fk_quiz_questions_topic FOREIGN KEY (topic_id) REFERENCES cert_topics(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
