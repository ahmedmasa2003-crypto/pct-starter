-- Quiz tries for course quizzes point at the lesson instead of a topic.
ALTER TABLE quiz_attempts
  MODIFY topic_id INT UNSIGNED NULL,
  ADD COLUMN lesson_id INT UNSIGNED NULL,
  ADD CONSTRAINT fk_quiz_attempts_lesson FOREIGN KEY (lesson_id) REFERENCES course_lessons(id) ON DELETE CASCADE;
