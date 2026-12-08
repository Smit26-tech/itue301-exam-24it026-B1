const express = require('express');
const Hub = require('../models/Hub');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

// 3. GET /api/v1/hubs (Public)
router.get('/', async (req, res) => {
  const hubs = await Hub.find().sort({ city: 1, name: 1 });
  res.json({ hubs });
});

// 4. PATCH /api/v1/hubs/:id (Agent only - toggle hub operation)
router.patch('/:id', authGuard, authorize('agent'), async (req, res) => {
  const hub = await Hub.findById(req.params.id);
  if (!hub) {
    return res.status(404).json({ message: 'Hub not found' });
  }

  if (typeof req.body?.isOperational === 'boolean') {
    hub.isOperational = req.body.isOperational;
  } else {
    hub.isOperational = !hub.isOperational;
  }

  await hub.save();
  res.json({ hub });
});

module.exports = router;
