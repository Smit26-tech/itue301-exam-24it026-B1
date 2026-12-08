const express = require('express');
const crypto = require('crypto');
const Parcel = require('../models/Parcel');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const parcelEvents = require('../events/parcelEvents');

const router = express.Router();

const calculateCharge = (weightKg, serviceType = 'standard') => {
  const standardCharge = 50 + 20 * Number(weightKg);
  const finalCharge = serviceType === 'express' ? standardCharge * 1.5 : standardCharge;
  return Math.round(finalCharge);
};

const generateTrackingId = () => {
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `SP-${randomPart}`;
};

// POST /api/v1/parcels (Customer only - server calculates charge & emits parcelBooked)
router.post('/', authGuard, authorize('customer'), validateParcel, async (req, res, next) => {
  try {
    const { originHub, destinationCity, weightKg, serviceType = 'standard' } = req.body;

    const charge = calculateCharge(weightKg, serviceType);
    const trackingId = generateTrackingId();

    const parcel = await Parcel.create({
      customerId: req.user._id,
      originHub,
      destinationCity,
      weightKg: Number(weightKg),
      serviceType,
      status: 'booked',
      charge,
      trackingId,
    });

    parcelEvents.emit('parcelBooked', parcel);

    return res.status(201).json({
      trackingId: parcel.trackingId,
      parcel,
    });
  } catch (error) {
    return next(error);
  }
});

// GET /api/v1/parcels/my (Customer only - view own parcels)
router.get('/my', authGuard, authorize('customer'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user._id }).sort({ createdAt: -1 });
    return res.json({ parcels });
  } catch (error) {
    return next(error);
  }
});

// PATCH /api/v1/parcels/:id/cancel (Customer only - cancel own booked parcel)
router.patch('/:id/cancel', authGuard, authorize('customer'), async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({ message: 'Parcel not found' });
    }

    if (parcel.customerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only cancel your own parcels' });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({ message: 'Only booked parcels can be cancelled' });
    }

    parcel.status = 'cancelled';
    await parcel.save();

    return res.json({ parcel });
  } catch (error) {
    return next(error);
  }
});

// PATCH /api/v1/parcels/:id/status (Agent only - update parcel status)
router.patch('/:id/status', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!Parcel.PARCEL_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `Invalid status. Allowed: ${Parcel.PARCEL_STATUSES.join(', ')}`,
      });
    }

    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({ message: 'Parcel not found' });
    }

    parcel.status = status;
    await parcel.save();

    return res.json({ parcel });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
