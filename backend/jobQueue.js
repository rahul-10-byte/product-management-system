import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';

const jobs = new Map();

export function createJob(type, meta = {}) {
  const id = uuidv4();
  const job = { id, type, status: 'queued', progress: 0, meta, error: null, result: null, createdAt: new Date() };
  jobs.set(id, job);
  return job;
}

export function getJob(id) {
  return jobs.get(id) || null;
}

export function updateJob(id, update) {
  const job = jobs.get(id);
  if (!job) return null;
  Object.assign(job, update);
  return job;
}

export function completeJob(id, result) {
  return updateJob(id, { status: 'completed', progress: 100, result });
}

export function failJob(id, error) {
  return updateJob(id, { status: 'failed', error: String(error) });
}

// Cleanup helper to remove temp files for a job
export function safeUnlink(filePath) {
  if (!filePath) return;
  try { fs.unlinkSync(filePath); } catch {}
}



