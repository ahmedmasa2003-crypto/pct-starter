CREATE TABLE certifications (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  provider VARCHAR(100) NOT NULL,
  domain_id INT UNSIGNED NOT NULL,
  difficulty ENUM('beginner', 'intermediate', 'advanced') NOT NULL,
  study_weeks INT UNSIGNED NOT NULL,
  exam_url VARCHAR(500) NOT NULL,
  description_en TEXT NULL,
  description_ar TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_certifications_domain FOREIGN KEY (domain_id) REFERENCES domains(id) ON DELETE RESTRICT,
  INDEX idx_certifications_provider (provider)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
