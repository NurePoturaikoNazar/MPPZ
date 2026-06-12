const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/users/me — own profile
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true, name: true, email: true, role: true,
        group: true, course: true, avatarUrl: true, createdAt: true,
        materials: {
          include: { files: true, subject: true, teacher: true },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const totalLikes = user.materials.reduce((sum, m) => sum + Math.max(0, m.ratingScore), 0);
    res.json({ ...user, totalLikes });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/users/:id — public profile
router.get('/:id', async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: parseInt(req.params.id) },
      select: {
        id: true, name: true, group: true, course: true, avatarUrl: true, createdAt: true,
        materials: {
          include: { files: true, subject: true },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const totalLikes = user.materials.reduce((sum, m) => sum + Math.max(0, m.ratingScore), 0);
    res.json({ ...user, totalLikes });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
