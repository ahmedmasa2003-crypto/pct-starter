-- Give certifications that were completed before this change a code too, so
-- their certificates can be verified. (New ones get a code from the server
-- the moment a reviewer approves them, see utils/verification-code.ts.)
-- RANDOM_BYTES is MySQL's secure random source (MD5 does not exist in newer
-- MySQL versions, so it can't be used here).
UPDATE user_certs
SET verification_code = CONCAT(
  'PCT-',
  SUBSTRING(HEX(RANDOM_BYTES(3)), 1, 5),
  '-',
  SUBSTRING(HEX(RANDOM_BYTES(3)), 1, 5)
)
WHERE status = 'completed' AND verification_code IS NULL;
