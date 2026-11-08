-- Before this change a student could mark a certification "completed" just by
-- tapping its badge. Those rows were never checked, so they go back to
-- "in progress" until the student sends proof and an admin approves it.
UPDATE user_certs SET status = 'in_progress', completed_at = NULL
WHERE status = 'completed' AND credential_id IS NULL;
