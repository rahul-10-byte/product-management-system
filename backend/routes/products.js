import express from 'express';
import { Product, Category, Op } from '../models.js';
import { requireAuth } from './auth.js';

export const productRouter = express.Router();

productRouter.use(requireAuth);

productRouter.post('/', async (req, res, next) => {
  try {
    const { name, image, price, categoryId } = req.body;
    if (!name || price == null || !categoryId) return res.status(400).json({ error: 'name, price, categoryId are required' });
    const created = await Product.create({ name, image, price, categoryId });
    res.status(201).json({ id: created.id, uniqueId: created.uniqueId });
  } catch (e) { next(e); }
});

// Server-side pagination + sort by price + search by product/category name
productRouter.get('/', async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(100, Math.max(1, Number(req.query.limit || 20)));
    const offset = (page - 1) * limit;
    const orderDir = (String(req.query.order || 'asc').toLowerCase() === 'desc') ? 'DESC' : 'ASC';
    const search = (req.query.search || '').toString().trim();
    const category = (req.query.category || '').toString().trim();

    const where = {};
    if (search) where.name = { [Op.like]: `%${search}%` };

    const categoryWhere = {};
    if (category) categoryWhere.name = { [Op.like]: `%${category}%` };

    const { rows, count } = await Product.findAndCountAll({
      where,
      include: [{ model: Category, where: categoryWhere, required: category ? true : false, attributes: ['id', 'name', 'uniqueId'] }],
      order: [['price', orderDir]],
      offset,
      limit
    });

    res.json({
      data: rows,
      meta: { page, limit, total: count, totalPages: Math.ceil(count / limit) }
    });
  } catch (e) { next(e); }
});

productRouter.get('/:id', async (req, res, next) => {
  try {
    const item = await Product.findByPk(req.params.id, { include: [{ model: Category }] });
    if (!item) return res.status(404).json({ error: 'not found' });
    res.json(item);
  } catch (e) { next(e); }
});

productRouter.patch('/:id', async (req, res, next) => {
  try {
    const { name, image, price, categoryId } = req.body;
    const item = await Product.findByPk(req.params.id);
    if (!item) return res.status(404).json({ error: 'not found' });
    if (name != null) item.name = name;
    if (image != null) item.image = image;
    if (price != null) item.price = price;
    if (categoryId != null) item.categoryId = categoryId;
    await item.save();
    res.json(item);
  } catch (e) { next(e); }
});

productRouter.delete('/:id', async (req, res, next) => {
  try {
    const item = await Product.findByPk(req.params.id);
    if (!item) return res.status(404).json({ error: 'not found' });
    await item.destroy();
    res.status(204).end();
  } catch (e) { next(e); }
});



