import { pool } from '../config/db';

export async function findSavedRoadmapIds(userId: number): Promise<number[]> {
  const [rows] = await pool.query('SELECT roadmap_id FROM saved_roadmaps WHERE user_id = ?', [
    userId,
  ]);
  return (rows as { roadmap_id: number }[]).map((row) => row.roadmap_id);
}

export async function save(userId: number, roadmapId: number): Promise<void> {
  await pool.query(
    'INSERT INTO saved_roadmaps (user_id, roadmap_id) VALUES (?, ?) ON DUPLICATE KEY UPDATE saved_at = saved_at',
    [userId, roadmapId],
  );
}

export async function unsave(userId: number, roadmapId: number): Promise<void> {
  await pool.query('DELETE FROM saved_roadmaps WHERE user_id = ? AND roadmap_id = ?', [
    userId,
    roadmapId,
  ]);
}
