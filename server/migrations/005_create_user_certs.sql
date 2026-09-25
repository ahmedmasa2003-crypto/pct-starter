CREATE TABLE user_certs (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  certification_id INT UNSIGNED NOT NULL,
  status ENUM('planned', 'in_progress', 'completed') NOT NULL DEFAULT 'planned',
  started_at DATE NULL,
  completed_at DATE NULL,
  notes TEXT NULL,
  UNIQUE KEY uq_user_certs_user_cert (user_id, certification_id),
  CONSTRAINT fk_user_certs_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_user_certs_certification FOREIGN KEY (certification_id) REFERENCES certifications(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
