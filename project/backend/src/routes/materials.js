const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { PrismaClient } = require('@prisma/client');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../../uploads');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
});

// GET /api/materials — search, filter, sort
router.get('/', async (req, res) => {
  try {
    const { q, subjectId, teacherId, fileType, course, sort = 'newest', page = 1, limit = 12 } = req.query;

    const where = {};
    if (q) where.title = { contains: q };
    if (subjectId) where.subjectId = parseInt(subjectId);
    if (teacherId) where.teacherId = parseInt(teacherId);
    if (course) where.course = parseInt(course);
    if (fileType) {
      where.files = { some: { fileType: fileType.toUpperCase() } };
    }

    const orderBy = sort === 'rating'
      ? { ratingScore: 'desc' }
      : sort === 'oldest'
      ? { createdAt: 'asc' }
      : { createdAt: 'desc' };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await prisma.material.count({ where });
    const materials = await prisma.material.findMany({
      where,
      orderBy,
      skip,
      take: parseInt(limit),
      include: {
        user: { select: { id: true, name: true, avatarUrl: true } },
        subject: true,
        teacher: true,
        files: true,
      },
    });

    res.json({ materials, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/materials/top — top rated this week
router.get('/top', async (req, res) => {
  try {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const materials = await prisma.material.findMany({
      where: { createdAt: { gte: weekAgo } },
      orderBy: { ratingScore: 'desc' },
      take: 4,
      include: {
        user: { select: { id: true, name: true, avatarUrl: true } },
        subject: true,
        teacher: true,
        files: true,
      },
    });

    res.json(materials);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/materials/:id
router.get('/:id', async (req, res) => {
  try {
    const material = await prisma.material.findUnique({
      where: { id: parseInt(req.params.id) },
      include: {
        user: { select: { id: true, name: true, avatarUrl: true, group: true, course: true } },
        subject: true,
        teacher: true,
        files: true,
        votes: true,
      },
    });
    if (!material) return res.status(404).json({ message: 'Material not found' });
    res.json(material);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/materials — upload new material (auth required)
router.post('/', authMiddleware, upload.array('files', 5), async (req, res) => {
  try {
    const { title, description, subjectId, teacherId, course } = req.body;
    if (!title) return res.status(400).json({ message: 'Title is required' });
    if (!req.files || req.files.length === 0)
      return res.status(400).json({ message: 'At least one file is required' });

    const material = await prisma.material.create({
      data: {
        title,
        description,
        userId: req.user.id,
        subjectId: subjectId ? parseInt(subjectId) : null,
        teacherId: teacherId ? parseInt(teacherId) : null,
        course: course ? parseInt(course) : null,
        files: {
          create: req.files.map((f) => ({
            fileUrl: '/uploads/' + f.filename,
            fileType: path.extname(f.originalname).replace('.', '').toUpperCase(),
            fileSize: f.size,
          })),
        },
      },
      include: { files: true, subject: true, teacher: true },
    });

    res.status(201).json(material);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/materials/:id (auth required, owner only)
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const material = await prisma.material.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!material) return res.status(404).json({ message: 'Not found' });
    if (material.userId !== req.user.id && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Forbidden' });

    const { title, description, subjectId, teacherId, course } = req.body;
    const updated = await prisma.material.update({
      where: { id: parseInt(req.params.id) },
      data: {
        title,
        description,
        subjectId: subjectId ? parseInt(subjectId) : null,
        teacherId: teacherId ? parseInt(teacherId) : null,
        course: course ? parseInt(course) : null,
      },
      include: { files: true, subject: true, teacher: true },
    });

    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/materials/:id (auth required, owner or admin)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const material = await prisma.material.findUnique({
      where: { id: parseInt(req.params.id) },
      include: { files: true },
    });
    if (!material) return res.status(404).json({ message: 'Not found' });
    if (material.userId !== req.user.id && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Forbidden' });

    // Delete physical files
    for (const file of material.files) {
      const filePath = path.join(__dirname, '../../', file.fileUrl);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    await prisma.material.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: 'Deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/materials/:id/vote (auth required)
router.post('/:id/vote', authMiddleware, async (req, res) => {
  try {
    const materialId = parseInt(req.params.id);
    const { voteType } = req.body; // +1 or -1
    if (voteType !== 1 && voteType !== -1)
      return res.status(400).json({ message: 'voteType must be 1 or -1' });

    const material = await prisma.material.findUnique({ where: { id: materialId } });
    if (!material) return res.status(404).json({ message: 'Material not found' });

    const existingVote = await prisma.vote.findUnique({
      where: { userId_materialId: { userId: req.user.id, materialId } },
    });

    let delta = 0;

    if (existingVote) {
      if (existingVote.voteType === voteType) {
        // Remove vote
        await prisma.vote.delete({ where: { id: existingVote.id } });
        delta = -voteType;
      } else {
        // Change vote
        await prisma.vote.update({ where: { id: existingVote.id }, data: { voteType } });
        delta = voteType * 2;
      }
    } else {
      await prisma.vote.create({ data: { userId: req.user.id, materialId, voteType } });
      delta = voteType;
    }

    const updated = await prisma.material.update({
      where: { id: materialId },
      data: { ratingScore: { increment: delta } },
    });

    res.json({ ratingScore: updated.ratingScore });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
