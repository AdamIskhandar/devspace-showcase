import { Router } from "express";
import Project from "../models/Project.js";
import { computeBadges } from "../lib/badges.js";

const router = Router();

// GET /api/users/:slug
router.get("/:slug", async (req, res) => {
  const projects = await Project.find({ slug: String(req.params.slug), approved: true }, "-approved -__v")
    .sort({ createdAt: 1 })
    .lean();
  if (!projects.length) return res.status(404).json({ error: "Coder tidak dijumpai" });
  res.json({
    name: projects[projects.length - 1].name,
    slug: req.params.slug,
    projects,
    totalLikes: projects.reduce((n, p) => n + p.likes, 0),
    badges: computeBadges(projects),
  });
});

export default router;
