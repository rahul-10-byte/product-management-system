import express from 'express';
import { User } from '../models.js';
import { requireAuth } from './auth.js';

export const userRouter = express.Router();

userRouter.use(requireAuth);

userRouter.get('/', async (req, res, next) => {
  try {
    const users = await User.findAll({ attributes: ['id', 'email', 'createdAt'] });
    res.json({ data: users });
  } catch (e) { next(e); }
});

userRouter.get('/:id', async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id, { attributes: ['id', 'email', 'createdAt'] });
    if (!user) return res.status(404).json({ error: 'not found' });
    res.json(user);
  } catch (e) { next(e); }
});

userRouter.patch('/:id', async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'not found' });
    if (email) user.email = email;
    await user.save();
    res.json({ id: user.id, email: user.email });
  } catch (e) { next(e); }
});

userRouter.delete('/:id', async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'not found' });
    await user.destroy();
    res.status(204).end();
  } catch (e) { next(e); }
});



