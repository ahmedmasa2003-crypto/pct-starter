CREATE TABLE blueprint_certs (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  blueprint_id INT UNSIGNED NOT NULL,
  certification_id INT UNSIGNED NOT NULL,
  achieved_date DATE NOT NULL,
  CONSTRAINT fk_blueprint_certs_blueprint FOREIGN KEY (blueprint_id) REFERENCES blueprints(id) ON DELETE CASCADE,
  CONSTRAINT fk_blueprint_certs_certification FOREIGN KEY (certification_id) REFERENCES certifications(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
