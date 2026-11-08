-- Study topics for each certification. A student ticks these off as they
-- study, and their tracker status is worked out from how many are ticked
-- (see docs/DECISIONS.md, "Automatic tracker status").
CREATE TABLE cert_topics (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  certification_id INT UNSIGNED NOT NULL,
  topic_order INT UNSIGNED NOT NULL,
  title_en VARCHAR(200) NOT NULL,
  title_ar VARCHAR(200) NOT NULL,
  UNIQUE KEY uq_cert_topics_order (certification_id, topic_order),
  CONSTRAINT fk_cert_topics_certification FOREIGN KEY (certification_id) REFERENCES certifications(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
