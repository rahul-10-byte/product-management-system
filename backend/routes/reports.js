import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { Product, Category, Op } from '../models.js';
import { requireAuth } from './auth.js';
import { createJob, updateJob, completeJob, failJob, getJob, safeUnlink } from '../jobQueue.js';
import { generateProductsCsv, generateProductsXlsx } from '../utils.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const reportRouter = express.Router();

reportRouter.use(requireAuth);

reportRouter.post('/products', async (req, res) => {
  const format = (req.query.format || 'csv').toString().toLowerCase();
  if (!['csv', 'xlsx'].includes(format)) return res.status(400).json({ error: 'format must be csv or xlsx' });

  const job = createJob('report-products', { format });
  res.status(202).json({ jobId: job.id });

  setImmediate(async () => {
    try {
      updateJob(job.id, { status: 'processing', progress: 10 });
      const search = (req.query.search || '').toString().trim();
      const category = (req.query.category || '').toString().trim();
      const orderDir = (String(req.query.order || 'asc').toLowerCase() === 'desc') ? 'DESC' : 'ASC';

      const where = {};
      if (search) where.name = { [Op.like]: `%${search}%` };
      const categoryWhere = {};
      if (category) categoryWhere.name = { [Op.like]: `%${category}%` };

      updateJob(job.id, { progress: 30 });
      const all = await Product.findAll({
        where,
        include: [{ model: Category, where: categoryWhere, required: !!category }],
        order: [['price', orderDir]]
      });

      updateJob(job.id, { progress: 50 });
      const fileName = `products-report-${job.id}.${format}`;
      const tmpDir = path.join(__dirname, '..', 'tmp');
      if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir, { recursive: true });
      const filePath = path.join(tmpDir, fileName);
      
      updateJob(job.id, { progress: 70 });
      if (format === 'csv') await generateProductsCsv(filePath, all);
      else await generateProductsXlsx(filePath, all);
      
      updateJob(job.id, { progress: 95 });
      completeJob(job.id, { filePath, fileName, count: all.length });
    } catch (e) {
      failJob(job.id, e.message || String(e));
    }
  });
});

reportRouter.get('/jobs/:id', (req, res) => {
  const job = getJob(req.params.id);
  if (!job) return res.status(404).json({ error: 'job not found' });
  const resp = { id: job.id, status: job.status, progress: job.progress || 0, error: job.error };
  if (job.status === 'completed' && job.result) {
    resp.downloadUrl = `/reports/download/${job.id}`;
    resp.fileName = job.result.fileName;
  }
  res.json(resp);
});

reportRouter.get('/download/:id', (req, res, next) => {
  try {
    const job = getJob(req.params.id);
    if (!job || job.status !== 'completed' || !job.result?.filePath) {
      return res.status(404).json({ error: 'file not ready' });
    }
    const filePath = job.result.filePath;
    const fileName = job.result.fileName || path.basename(filePath);
    
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'file not found' });
    }
    
    // Set proper headers for download
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    res.setHeader('Content-Type', filePath.endsWith('.csv') ? 'text/csv' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    
    // Send file
    res.sendFile(path.resolve(filePath), (err) => {
      if (err) {
        console.error('Download error:', err);
        if (!res.headersSent) {
          res.status(500).json({ error: 'Failed to download file' });
        }
      }
    });
  } catch (e) {
    next(e);
  }
});



