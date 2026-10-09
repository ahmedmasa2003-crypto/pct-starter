import type { ResultSetHeader, RowDataPacket } from 'mysql2';

import { pool } from '../config/db';

export interface RoadmapRecord extends RowDataPacket {
  id: number;
  domain_id: number;
  title_en: string;
  title_ar: string;
  description_en: string | null;
  description_ar: string | null;
}

export interface RoadmapStepRecord extends RowDataPacket {
  id: number;
  roadmap_id: number;
  certification_id: number;
  step_order: number;
  note_en: string | null;
  note_ar: string | null;
}

export async function findAll(domainId?: number): Promise<RoadmapRecord[]> {
  if (domainId) {
    const [rows] = await pool.query<RoadmapRecord[]>(
      'SELECT * FROM roadmaps WHERE domain_id = ? ORDER BY id',
      [domainId],
    );
    return rows;
  }
  const [rows] = await pool.query<RoadmapRecord[]>('SELECT * FROM roadmaps ORDER BY id');
  return rows;
}

export async function findById(id: number): Promise<RoadmapRecord | null> {
  const [rows] = await pool.query<RoadmapRecord[]>('SELECT * FROM roadmaps WHERE id = ? LIMIT 1', [id]);
  return rows[0] ?? null;
}

export async function findSteps(roadmapId: number): Promise<RoadmapStepRecord[]> {
  const [rows] = await pool.query<RoadmapStepRecord[]>(
    'SELECT * FROM roadmap_steps WHERE roadmap_id = ? ORDER BY step_order',
    [roadmapId],
  );
  return rows;
}

export async function findStepById(stepId: number): Promise<RoadmapStepRecord | null> {
  const [rows] = await pool.query<RoadmapStepRecord[]>(
    'SELECT * FROM roadmap_steps WHERE id = ? LIMIT 1',
    [stepId],
  );
  return rows[0] ?? null;
}

export async function addStep(
  roadmapId: number,
  certificationId: number,
  noteEn: string,
  noteAr: string,
): Promise<RoadmapStepRecord> {
  const existingSteps = await findSteps(roadmapId);
  const stepOrder = existingSteps.length + 1;
  const [result] = await pool.query<ResultSetHeader>(
    'INSERT INTO roadmap_steps (roadmap_id, certification_id, step_order, note_en, note_ar) VALUES (?, ?, ?, ?, ?)',
    [roadmapId, certificationId, stepOrder, noteEn, noteAr],
  );
  const created = await findStepById(result.insertId);
  if (!created) {
    throw new Error('Failed to load the roadmap step that was just created');
  }
  return created;
}

export async function removeStep(stepId: number): Promise<void> {
  await pool.query('DELETE FROM roadmap_steps WHERE id = ?', [stepId]);
}

export async function swapStepOrder(stepAId: number, stepBId: number): Promise<void> {
  const stepA = await findStepById(stepAId);
  const stepB = await findStepById(stepBId);
  if (!stepA || !stepB) return;

  await pool.query('UPDATE roadmap_steps SET step_order = ? WHERE id = ?', [
    stepB.step_order,
    stepA.id,
  ]);
  await pool.query('UPDATE roadmap_steps SET step_order = ? WHERE id = ?', [
    stepA.step_order,
    stepB.id,
  ]);
}
