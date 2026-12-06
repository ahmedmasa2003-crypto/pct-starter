CREATE TABLE course_lessons (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  chapter_id INT UNSIGNED NOT NULL,
  lesson_order INT UNSIGNED NOT NULL,
  type ENUM('video', 'slides', 'quiz') NOT NULL,
  title_en VARCHAR(200) NOT NULL,
  title_ar VARCHAR(200) NOT NULL,
  duration_minutes INT UNSIGNED NOT NULL DEFAULT 5,
  -- Only a link to the official video (never the media file).
  video_url VARCHAR(500) NULL,
  -- JSON array of {"title": {"en","ar"}, "body": {"en","ar"}}, written by the PCT team.
  slides_json JSON NULL,
  -- The official Microsoft Learn page this lesson summarises.
  source_url VARCHAR(500) NULL,
  UNIQUE KEY uq_course_lessons_order (chapter_id, lesson_order),
  CONSTRAINT fk_course_lessons_chapter FOREIGN KEY (chapter_id) REFERENCES course_chapters(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
