CREATE TABLE roadmap_steps (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  roadmap_id INT UNSIGNED NOT NULL,
  certification_id INT UNSIGNED NOT NULL,
  step_order INT UNSIGNED NOT NULL,
  note_en TEXT NULL,
  note_ar TEXT NULL,
  UNIQUE KEY uq_roadmap_steps_order (roadmap_id, step_order),
  CONSTRAINT fk_roadmap_steps_roadmap FOREIGN KEY (roadmap_id) REFERENCES roadmaps(id) ON DELETE CASCADE,
  CONSTRAINT fk_roadmap_steps_certification FOREIGN KEY (certification_id) REFERENCES certifications(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
