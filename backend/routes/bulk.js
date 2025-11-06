import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { Product, Category } from '../models.js';
import { requireAuth } from './auth.js';
import { createJob, updateJob, completeJob, failJob, safeUnlink, getJob } from '../jobQueue.js';
import { parseCsvFile, parseXlsxFile } from '../utils.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function bulkRouter(upload) {
  const router = express.Router();
  router.use(requireAuth);

  router.post('/products', async (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'file is required' });
    const ext = path.extname(req.file.originalname).toLowerCase();
    const job = createJob('bulk-products', { filePath: req.file.path, ext });
    res.status(202).json({ jobId: job.id });

    // async processing
    setImmediate(async () => {
      try {
        updateJob(job.id, { status: 'processing', progress: 1 });
        const rows = [];
        const onRow = (r) => rows.push(r);
        if (ext === '.csv') {
          await parseCsvFile(req.file.path, onRow);
        } else if (ext === '.xlsx') {
          await parseXlsxFile(req.file.path, onRow);
        } else {
          throw new Error('Unsupported file type');
        }

        const total = rows.length || 1;
        const batchSize = 1000;
        for (let i = 0; i < rows.length; i += batchSize) {
          const slice = rows.slice(i, i + batchSize);
          const catCache = new Map();
          // upsert categories first
          for (const r of slice) {
            const categoryName = String(r.category || r.categoryName || r.Category || '').trim();
            if (!categoryName) continue;
            if (!catCache.has(categoryName)) {
              let c = await Category.findOne({ where: { name: categoryName } });
              if (!c) c = await Category.create({ name: categoryName });
              catCache.set(categoryName, c.id);
            }
          }
          const items = slice
            .filter(r => r.name || r.Name)
            .map(r => ({
              name: String(r.name || r.Name).trim(),
              image: r.image || r.Image || null,
              price: Number(r.price || r.Price || 0),
              categoryId: catCache.get(String(r.category || r.categoryName || r.Category || '').trim())
            }))
            .filter(x => x.name && x.categoryId);

          if (items.length) await Product.bulkCreate(items, { validate: true });
          updateJob(job.id, { progress: Math.min(99, Math.round(((i + slice.length) / total) * 100)) });
          await new Promise(r => setTimeout(r, 0));
        }
        completeJob(job.id, { inserted: rows.length });
      } catch (e) {
        failJob(job.id, e.message || String(e));
      } finally {
        safeUnlink(req.file.path);
      }
    });
  });

  router.get('/jobs/:id', (req, res) => {
    const job = getJob(req.params.id);
    if (!job) return res.status(404).json({ error: 'job not found' });
    res.json({ id: job.id, status: job.status, progress: job.progress, error: job.error, result: job.result, meta: job.meta });
  });

  return router;
}


