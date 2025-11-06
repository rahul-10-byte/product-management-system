import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { User } from '../models.js';

export const authRouter = express.Router();

authRouter.post('/register', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'email and password are required' });
    const exists = await User.findOne({ where: { email } });
    if (exists) return res.status(409).json({ error: 'email already registered' });
    const created = await User.create({ email, passwordHash: password });
    res.status(201).json({ id: created.id, email: created.email });
  } catch (e) { next(e); }
});

authRouter.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'email and password are required' });
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(401).json({ error: 'invalid credentials' });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'invalid credentials' });
    const token = jwt.sign({ sub: user.id, email: user.email }, process.env.JWT_SECRET || 'dev', { expiresIn: '8h' });
    res.json({ token });
  } catch (e) { next(e); }
});

export function requireAuth(req, res, next) {
  try {
    const auth = req.headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
    if (!token) return res.status(401).json({ error: 'missing token' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev');
    req.user = decoded;
    next();
  } catch (e) { return res.status(401).json({ error: 'invalid token' }); }
}



