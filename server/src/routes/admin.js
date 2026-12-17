import { Router } from 'express';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { rateLimit } from 'express-rate-limit';
import Project from '../models/Project.js';
import Session from '../models/Session.js';
import { generateUniqueCode } from '../lib/sessions.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();
const loginLimiter = rateLimit({
	windowMs: 15 * 60 * 1000,
	limit: 10,
	message: { error: 'Terlalu banyak cubaan login' },
});

function safeEqual(a, b) {
	const x = Buffer.from(String(a));
	const y = Buffer.from(String(b));
	return x.length === y.length && crypto.timingSafeEqual(x, y);
}

// POST /api/admin/login { password }
router.post('/login', loginLimiter, (req, res) => {
	if (
		!process.env.ADMIN_PASSWORD ||
		!safeEqual(req.body?.password || '', process.env.ADMIN_PASSWORD)
	)
		return res.status(401).json({ error: 'Password salah' });
	const token = jwt.sign({ role: 'admin' }, process.env.JWT_SECRET, {
		expiresIn: '12h',
	});
	res.json({ token });
});

router.use(requireAdmin);

// GET /api/admin/projects?status=pending|approved
router.get('/projects', async (req, res) => {
	const approved = req.query.status === 'approved';
	const projects = await Project.find({ approved })
		.sort({ createdAt: -1 })
		.limit(200)
		.lean();
	res.json(projects);
});

// PATCH /api/admin/projects/:id { approved?, featured? }
router.patch('/projects/:id', async (req, res) => {
	if (!mongoose.isValidObjectId(req.params.id))
		return res.status(404).json({ error: 'Tidak dijumpai' });
	const update = {};
	if (typeof req.body.approved === 'boolean')
		update.approved = req.body.approved;
	if (typeof req.body.featured === 'boolean')
		update.featured = req.body.featured;
	const p = await Project.findByIdAndUpdate(req.params.id, update, {
		returnDocument: 'after',
	});
	if (!p) return res.status(404).json({ error: 'Tidak dijumpai' });
	res.json(p);
});

// DELETE /api/admin/projects/:id
router.delete('/projects/:id', async (req, res) => {
	if (!mongoose.isValidObjectId(req.params.id))
		return res.status(404).json({ error: 'Tidak dijumpai' });
	await Project.findByIdAndDelete(req.params.id);
	res.status(204).end();
});

export default router;

// ---------- Sesi & kod sesi ----------

// GET /api/admin/sessions
router.get('/sessions', async (_req, res) => {
	const sessions = await Session.find().sort({ createdAt: -1 }).lean();
	const counts = await Project.aggregate([
		{ $group: { _id: '$session', n: { $sum: 1 } } },
	]);
	const byName = Object.fromEntries(counts.map((c) => [c._id, c.n]));
	res.json(sessions.map((s) => ({ ...s, projects: byName[s.name] || 0 })));
});

// POST /api/admin/sessions { name, title } -> cipta sesi dengan kod rawak
router.post('/sessions', async (req, res) => {
	const name = String(req.body?.name || '').trim();
	const title = String(req.body?.title || '').trim();
	if (!name)
		return res
			.status(400)
			.json({ error: 'Nama sesi diperlukan, contoh: DevSpace #3' });
	if (await Session.exists({ name }))
		return res.status(409).json({ error: 'Nama sesi sudah wujud' });
	const session = await Session.create({
		name,
		title,
		code: await generateUniqueCode(name),
	});
	res.status(201).json(session);
});

// PATCH /api/admin/sessions/:id { title?, active?, regenerate? }
router.patch('/sessions/:id', async (req, res) => {
	if (!mongoose.isValidObjectId(req.params.id))
		return res.status(404).json({ error: 'Tidak dijumpai' });
	const session = await Session.findById(req.params.id);
	if (!session) return res.status(404).json({ error: 'Tidak dijumpai' });
	if (typeof req.body.title === 'string') {
		session.title = req.body.title.trim();
		await Project.updateMany(
			{ session: session.name },
			{ sessionTitle: session.title },
		);
	}
	if (typeof req.body.active === 'boolean') session.active = req.body.active;
	if (req.body.regenerate)
		session.code = await generateUniqueCode(session.name);
	await session.save();
	res.json(session);
});

// DELETE /api/admin/sessions/:id  (projek sedia ada tidak dipadam)
router.delete('/sessions/:id', async (req, res) => {
	if (!mongoose.isValidObjectId(req.params.id))
		return res.status(404).json({ error: 'Tidak dijumpai' });
	await Session.findByIdAndDelete(req.params.id);
	res.status(204).end();
});
