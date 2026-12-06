-- A quiz lesson owns its questions (older topic-based quizzes keep topic_id).
ALTER TABLE quiz_questions
  MODIFY topic_id INT UNSIGNED NULL,
  ADD COLUMN lesson_id INT UNSIGNED NULL,
  ADD UNIQUE KEY uq_quiz_questions_lesson_order (lesson_id, question_order),
  ADD CONSTRAINT fk_quiz_questions_lesson FOREIGN KEY (lesson_id) REFERENCES course_lessons(id) ON DELETE CASCADE;
