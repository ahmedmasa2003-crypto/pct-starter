-- A unique, hard-to-guess code for each completed certification. It is
-- printed on the PCT certificate, and anyone can check it on the public
-- "Verify a certificate" page.
ALTER TABLE user_certs
  ADD COLUMN verification_code VARCHAR(20) NULL,
  ADD UNIQUE KEY uq_user_certs_verification_code (verification_code);
