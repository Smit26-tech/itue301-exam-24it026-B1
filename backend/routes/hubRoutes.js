const express = require('express');
const NodeCache = require('node-cache');
const Hub = require('../models/Hub');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();
const hubCache = new NodeCache({ stdTTL: 60 });
const HUBS_CACHE_KEY = 'active_hubs';

// GET /api/hubs
router.get('/', async (req, res) => {
  const showAll = req.query.all === 'true';

  if (!showAll) {
    const cached = hubCache.get(HUBS_CACHE_KEY);
    if (cached) {
      return res.json({ hubs: cached, cached: true });
    }
  }

  const filter = showAll ? {} : { isActive: true };
  const hubs = await Hub.find(filter).sort({ city: 1, name: 1 });

  if (!showAll) {
    hubCache.set(HUBS_CACHE_KEY, hubs);
  }

  res.json({ hubs, cached: false });
});

// POST /api/hubs
router.post('/', authGuard, authorize('agent', 'admin'), async (req, res) => {
  const { name, code, city, address, capacity } = req.body;

  const hub = await Hub.create({
    name,
    code,
    city,
    address,
    capacity,
  });

  hubCache.del(HUBS_CACHE_KEY);
  res.status(201).json({ hub });
});

// PATCH /api/hubs/:id
router.patch('/:id', authGuard, authorize('agent', 'admin'), async (req, res) => {
  const hub = await Hub.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!hub) {
    return res.status(404).json({ message: 'Hub not found' });
  }

  hubCache.del(HUBS_CACHE_KEY);
  res.json({ hub });
});

module.exports = router;
