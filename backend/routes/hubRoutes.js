const express = require('express');
const NodeCache = require('node-cache');
const Hub = require('../models/Hub');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

const hubCache = new NodeCache({ stdTTL: 60 });
const HUBS_CACHE_KEY = 'all_hubs';

// GET /api/v1/hubs (Public - cached for 60s)
router.get('/', async (req, res, next) => {
  try {
    const cachedHubs = hubCache.get(HUBS_CACHE_KEY);
    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      return res.json({ hubs: cachedHubs });
    }

    const hubs = await Hub.find().sort({ city: 1, name: 1 }).lean();
    hubCache.set(HUBS_CACHE_KEY, hubs);

    res.set('X-Cache', 'MISS');
    return res.json({ hubs });
  } catch (error) {
    return next(error);
  }
});

// PATCH /api/v1/hubs/:id (Agent only - toggle hub operation & invalidate cache)
router.patch('/:id', authGuard, authorize('agent'), async (req, res, next) => {
  try {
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
    hubCache.del(HUBS_CACHE_KEY);

    return res.json({ hub });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
