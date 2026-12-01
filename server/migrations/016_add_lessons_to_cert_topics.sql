-- Lesson content for study topics: a short summary written by the PCT team
-- (not copied from the provider), a link to the provider's free official
-- training, and for a timed practice exam its time limit.
ALTER TABLE cert_topics
  ADD COLUMN summary_en TEXT NULL,
  ADD COLUMN summary_ar TEXT NULL,
  ADD COLUMN learn_url VARCHAR(500) NULL,
  ADD COLUMN time_limit_minutes INT UNSIGNED NULL;
