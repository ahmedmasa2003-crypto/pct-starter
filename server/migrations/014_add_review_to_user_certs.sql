-- "pending_review" = the student finished every topic and sent their
-- credential ID; an admin must approve it before it becomes "completed".
ALTER TABLE user_certs
  MODIFY status ENUM('planned', 'in_progress', 'pending_review', 'completed') NOT NULL DEFAULT 'planned',
  ADD COLUMN credential_id VARCHAR(100) NULL,
  ADD COLUMN credential_url VARCHAR(500) NULL,
  ADD COLUMN submitted_at TIMESTAMP NULL,
  ADD COLUMN reviewed_at TIMESTAMP NULL,
  ADD COLUMN reviewed_by INT UNSIGNED NULL,
  ADD COLUMN review_note VARCHAR(500) NULL,
  ADD CONSTRAINT fk_user_certs_reviewer FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL;
