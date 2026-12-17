import { Router } from 'express';
import mongoose from 'mongoose';
import { rateLimit } from 'express-rate-limit';
import Project from '../models/Project.js';
import { upload, storeImage } from '../lib/upload.js';
import { resolveSessionCode } from '../lib/sessions.js';
import Session from '../models/Session.js';

const router = Router();

const submitLimiter = rateLimit({
	windowMs: 60 * 60 * 1000,
	limit: 10,
	standardHeaders: true,
	legacyHeaders: false,
	message: { error: 'Terlalu banyak cubaan. Cuba lagi sejam lagi.' },
});
const likeLimiter = rateLimit({
	windowMs: 60 * 1000,
	limit: 30,
	standardHeaders: true,
	legacyHeaders: false,
	message: { error: 'Perlahan sikit 😅' },
});

const PUBLIC_FIELDS = '-approved -__v';
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const isUrl = (s) => {
	try {
		const u = new URL(s);
		return u.protocol === 'http:' || u.protocol === 'https:';
	} catch {
		return false;
	}
};

// GET /api/projects?session=&tag=&q=&sort=new|popular
router.get('/', async (req, res) => {
	const { session, tag, q, sort } = req.query;
	const filter = { approved: true };
	if (session) filter.session = String(session);
	if (tag) filter.tags = String(tag).toLowerCase();
	if (q) {
		const rx = new RegExp(escapeRegex(String(q).slice(0, 50)), 'i');
		filter.$or = [{ title: rx }, { name: rx }, { description: rx }];
	}
	const order =
		sort === 'popular' ? { likes: -1, createdAt: -1 } : { createdAt: -1 };
	const projects = await Project.find(filter, PUBLIC_FIELDS)
		.sort(order)
		.limit(100)
		.lean();
	res.json(projects);
});

// GET /api/projects/meta  -> senarai sesi, tag dan statistik
router.get('/meta', async (_req, res) => {
	const [sessions, tags, total, names, likes, info] = await Promise.all([
		Project.distinct('session', { approved: true }),
		Project.distinct('tags', { approved: true }),
		Project.countDocuments({ approved: true }),
		Project.distinct('slug', { approved: true }),
		Project.aggregate([
			{ $match: { approved: true } },
			{ $group: { _id: null, n: { $sum: '$likes' } } },
		]),
		Session.find({}, 'name title -_id').lean(),
	]);
	const titles = Object.fromEntries(
		info.filter((s) => s.title).map((s) => [s.name, s.title]),
	);
	res.json({
		sessions: sessions.sort(),
		sessionTitles: titles,
		tags: tags.sort(),
		stats: { projects: total, coders: names.length, likes: likes[0]?.n || 0 },
	});
});

// GET /api/projects/:id
router.get('/:id', async (req, res) => {
	if (!mongoose.isValidObjectId(req.params.id))
		return res.status(404).json({ error: 'Projek tidak dijumpai' });
	const project = await Project.findOne(
		{ _id: req.params.id, approved: true },
		PUBLIC_FIELDS,
	).lean();
	if (!project) return res.status(404).json({ error: 'Projek tidak dijumpai' });
	res.json(project);
});

// POST /api/projects  (multipart/form-data)
router.post('/', submitLimiter, upload.single('image'), async (req, res) => {
	const b = req.body;
	const session = await resolveSessionCode(b.code);
	if (!session)
		return res
			.status(403)
			.json({ error: 'Kod sesi tidak sah atau sudah ditutup' });

	const errors = [];
	if (!b.name?.trim()) errors.push('Nama diperlukan');
	if (!b.title?.trim()) errors.push('Tajuk projek diperlukan');
	if (!isUrl(b.liveUrl))
		errors.push('Link live mesti bermula dengan http:// atau https://');
	if (b.githubUrl && !isUrl(b.githubUrl)) errors.push('Link GitHub tidak sah');
	if (!req.file) errors.push('Screenshot atau GIF diperlukan');
	if (errors.length) return res.status(400).json({ error: errors.join('. ') });

	const tags = String(b.tags || '')
		.split(',')
		.map((t) => t.trim().toLowerCase().replace(/^#/, ''))
		.filter(Boolean)
		.slice(0, 5);

	const imageUrl = await storeImage(req.file);
	const project = await Project.create({
		name: b.name,
		title: b.title,
		session: session.name,
		sessionTitle: session.title,
		description: b.description,
		learned: b.learned,
		tags: [...new Set(tags)],
		imageUrl,
		liveUrl: b.liveUrl,
		githubUrl: b.githubUrl || undefined,
	});
	res
		.status(201)
		.json({
			id: project._id,
			message: 'Projek diterima! Ia akan dipaparkan selepas disemak.',
		});
});

// POST /api/projects/:id/like
router.post('/:id/like', likeLimiter, async (req, res) => {
	if (!mongoose.isValidObjectId(req.params.id))
		return res.status(404).json({ error: 'Projek tidak dijumpai' });
	const delta = req.body?.unlike ? -1 : 1;
	const filter = { _id: req.params.id, approved: true };
	if (delta < 0) filter.likes = { $gt: 0 };
	const p = await Project.findOneAndUpdate(
		filter,
		{ $inc: { likes: delta } },
		{ returnDocument: 'after' },
	);
	if (!p) return res.status(404).json({ error: 'Projek tidak dijumpai' });
	res.json({ likes: p.likes });
});

export default router;
