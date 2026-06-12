const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { adminMiddleware } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/subjects
router.get('/', async (req, res) => {
  const subjects = await prisma.subject.findMany({ orderBy: { name: 'asc' } });
  res.json(subjects);
});

// POST /api/subjects (admin only)
router.post('/', adminMiddleware, async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'Name required' });
    const subject = await prisma.subject.create({ data: { name } });
    res.status(201).json(subject);
  } catch (err) {
    if (err.code === 'P2002') return res.status(409).json({ message: 'Subject already exists' });
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/subjects/:id (admin only)
router.delete('/:id', adminMiddleware, async (req, res) => {
  await prisma.subject.delete({ where: { id: parseInt(req.params.id) } });
  res.json({ message: 'Deleted' });
});

module.exports = router;
