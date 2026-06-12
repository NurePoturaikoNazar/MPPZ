const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { adminMiddleware } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/teachers
router.get('/', async (req, res) => {
  const teachers = await prisma.teacher.findMany({ orderBy: { fullName: 'asc' } });
  res.json(teachers);
});

// POST /api/teachers (admin only)
router.post('/', adminMiddleware, async (req, res) => {
  try {
    const { fullName } = req.body;
    if (!fullName) return res.status(400).json({ message: 'fullName required' });
    const teacher = await prisma.teacher.create({ data: { fullName } });
    res.status(201).json(teacher);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/teachers/:id (admin only)
router.delete('/:id', adminMiddleware, async (req, res) => {
  await prisma.teacher.delete({ where: { id: parseInt(req.params.id) } });
  res.json({ message: 'Deleted' });
});

module.exports = router;
