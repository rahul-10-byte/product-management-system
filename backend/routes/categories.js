import express from 'express';
import { Category, Product } from '../models.js';
import { requireAuth } from './auth.js';

export const categoryRouter = express.Router();

categoryRouter.use(requireAuth);

categoryRouter.post('/', async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: 'name is required' });
    const created = await Category.create({ name });
    res.status(201).json({ id: created.id, uniqueId: created.uniqueId, name: created.name });
  } catch (e) { next(e); }
});

categoryRouter.get('/', async (req, res, next) => {
  try {
    const list = await Category.findAll({ order: [['name', 'ASC']] });
    res.json({ data: list.map(c => ({ id: c.id, uniqueId: c.uniqueId, name: c.name })) });
  } catch (e) { next(e); }
});

categoryRouter.get('/:id', async (req, res, next) => {
  try {
    const c = await Category.findByPk(req.params.id);
    if (!c) return res.status(404).json({ error: 'not found' });
    res.json({ id: c.id, uniqueId: c.uniqueId, name: c.name });
  } catch (e) { next(e); }
});

categoryRouter.patch('/:id', async (req, res, next) => {
  try {
    const { name } = req.body;
    const c = await Category.findByPk(req.params.id);
    if (!c) return res.status(404).json({ error: 'not found' });
    if (name) c.name = name;
    await c.save();
    res.json({ id: c.id, uniqueId: c.uniqueId, name: c.name });
  } catch (e) { next(e); }
});

categoryRouter.delete('/:id', async (req, res, next) => {
  try {
    const c = await Category.findByPk(req.params.id);
    if (!c) return res.status(404).json({ error: 'not found' });
    
    // Check if any products are using this category
    const productCount = await Product.count({ where: { categoryId: c.id } });
    if (productCount > 0) {
      return res.status(409).json({ 
        error: `Cannot delete category "${c.name}" because it has ${productCount} product(s) associated with it. Please delete or reassign the products first.` 
      });
    }
    
    await c.destroy();
    res.status(204).end();
  } catch (e) {
    // Handle foreign key constraint errors
    if (e.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(409).json({ 
        error: `Cannot delete category because it has products associated with it. Please delete or reassign the products first.` 
      });
    }
    next(e);
  }
});



