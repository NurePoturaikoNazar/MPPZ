const express = require('express');
const path = require('path');
const fs = require('fs');
const { PrismaClient } = require('@prisma/client');
const { adminMiddleware } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/admin/stats
router.get('/stats', adminMiddleware, async (req, res) => {
  try {
    const totalUsers = await prisma.user.count();
    const totalMaterials = await prisma.material.count();
    const totalFiles = await prisma.file.count();

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const materialsToday = await prisma.material.count({
      where: { createdAt: { gte: today } },
    });
    const usersToday = await prisma.user.count({
      where: { createdAt: { gte: today } },
    });

    res.json({ totalUsers, totalMaterials, totalFiles, materialsToday, usersToday });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/admin/users
router.get('/users', adminMiddleware, async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true, name: true, email: true, role: true,
        group: true, course: true, isBanned: true, createdAt: true,
        _count: { select: { materials: true } },
      },
    });
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/admin/users/:id/ban
router.put('/users/:id/ban', adminMiddleware, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role === 'admin') return res.status(403).json({ message: 'Cannot ban admin' });

    const updated = await prisma.user.update({
      where: { id: parseInt(req.params.id) },
      data: { isBanned: !user.isBanned },
    });
    res.json({ isBanned: updated.isBanned });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/admin/materials
router.get('/materials', adminMiddleware, async (req, res) => {
  try {
    const materials = await prisma.material.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, email: true } },
        subject: true,
        files: true,
      },
    });
    res.json(materials);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/admin/materials/:id
router.delete('/materials/:id', adminMiddleware, async (req, res) => {
  try {
    const material = await prisma.material.findUnique({
      where: { id: parseInt(req.params.id) },
      include: { files: true },
    });
    if (!material) return res.status(404).json({ message: 'Not found' });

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

module.exports = router;
