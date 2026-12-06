-- Structured courses: chapters -> ordered lessons (video / slides / quiz).
-- A lesson unlocks when the previous lesson of its chapter is completed, and a
-- chapter unlocks when the previous chapter is completed (enforced by the API).
CREATE TABLE course_chapters (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  certification_id INT UNSIGNED NOT NULL,
  chapter_order INT UNSIGNED NOT NULL,
  title_en VARCHAR(200) NOT NULL,
  title_ar VARCHAR(200) NOT NULL,
  -- Finishing the chapter ticks this checklist topic, so the existing
  -- tracker status / review / certificate flow keeps working unchanged.
  topic_id INT UNSIGNED NULL,
  UNIQUE KEY uq_course_chapters_order (certification_id, chapter_order),
  CONSTRAINT fk_course_chapters_certification FOREIGN KEY (certification_id) REFERENCES certifications(id) ON DELETE CASCADE,
  CONSTRAINT fk_course_chapters_topic FOREIGN KEY (topic_id) REFERENCES cert_topics(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
