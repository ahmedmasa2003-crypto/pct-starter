-- After 019, a tracked certification whose only tick was that topic has no
-- ticks left, so it goes back to "planned" (same rule as everywhere else).
UPDATE user_certs uc
SET uc.status = 'planned', uc.started_at = NULL
WHERE uc.status = 'in_progress'
  AND NOT EXISTS (SELECT 1 FROM user_cert_topics t WHERE t.user_cert_id = uc.id);
