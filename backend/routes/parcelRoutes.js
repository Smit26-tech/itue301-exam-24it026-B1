const express = require('express');
const crypto = require('crypto');
const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const { parcelEvents, EVENTS } = require('../events/parcelEvents');

const router = express.Router();

const RATE_PER_KG = {
  standard: 50,
  express: 90,
  fragile: 80,
  documents: 40,
};

const calculatePrice = (weightKg, parcelType = 'standard') => {
  const rate = RATE_PER_KG[parcelType] || RATE_PER_KG.standard;
  const baseFee = 30;
  return Math.round((baseFee + Number(weightKg) * rate) * 100) / 100;
};

const generateTrackingId = () => {
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  const timePart = Date.now().toString(36).slice(-4).toUpperCase();
  return `SP-${timePart}${randomPart}`;
};

// POST /api/parcels - Book a new parcel
router.post('/', authGuard, validateParcel, async (req, res) => {
  const {
    recipientName,
    recipientPhone,
    recipientAddress,
    originHub,
    destinationHub,
    weightKg,
    parcelType = 'standard',
    notes = '',
  } = req.body;

  const [origin, destination] = await Promise.all([
    Hub.findById(originHub),
    Hub.findById(destinationHub),
  ]);

  if (!origin || !destination) {
    return res.status(404).json({ message: 'Origin or destination hub not found' });
  }

  const price = calculatePrice(weightKg, parcelType);
  const trackingId = generateTrackingId();

  const parcel = await Parcel.create({
    trackingId,
    sender: req.user._id,
    recipientName,
    recipientPhone,
    recipientAddress,
    originHub,
    destinationHub,
    weightKg: Number(weightKg),
    parcelType,
    price,
    notes,
    status: 'booked',
    history: [
      {
        status: 'booked',
        note: 'Parcel booked by customer',
        updatedBy: req.user._id,
      },
    ],
  });

  await parcel.populate([
    { path: 'originHub', select: 'name code city' },
    { path: 'destinationHub', select: 'name code city' },
    { path: 'sender', select: 'name email' },
  ]);

  parcelEvents.emit(EVENTS.PARCEL_BOOKED, parcel);
  res.status(201).json({ parcel });
});

// GET /api/parcels/my - Customer's own parcels
router.get('/my', authGuard, async (req, res) => {
  const parcels = await Parcel.find({ sender: req.user._id })
    .populate('originHub', 'name code city')
    .populate('destinationHub', 'name code city')
    .sort({ createdAt: -1 });

  res.json({ parcels });
});

// GET /api/parcels/track/:trackingId - Public tracking lookup
router.get('/track/:trackingId', async (req, res) => {
  const parcel = await Parcel.findOne({
    trackingId: req.params.trackingId.toUpperCase(),
  })
    .populate('originHub', 'name code city')
    .populate('destinationHub', 'name code city')
    .select('-sender');

  if (!parcel) {
    return res.status(404).json({ message: 'Parcel not found' });
  }

  res.json({ parcel });
});

// GET /api/parcels - Agent/Admin list all parcels
router.get('/', authGuard, authorize('agent', 'admin'), async (req, res) => {
  const filter = {};
  if (req.query.status) {
    filter.status = req.query.status;
  }

  const parcels = await Parcel.find(filter)
    .populate('sender', 'name email phone')
    .populate('originHub', 'name code city')
    .populate('destinationHub', 'name code city')
    .sort({ createdAt: -1 });

  res.json({ parcels });
});

// PATCH /api/parcels/:id/status - Agent/Admin update status
router.patch(
  '/:id/status',
  authGuard,
  authorize('agent', 'admin'),
  async (req, res) => {
    const { status, note = '' } = req.body;

    if (!Parcel.PARCEL_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `Invalid status. Allowed: ${Parcel.PARCEL_STATUSES.join(', ')}`,
      });
    }

    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({ message: 'Parcel not found' });
    }

    const previousStatus = parcel.status;
    parcel.status = status;
    parcel.history.push({
      status,
      note: note || `Status updated to ${status}`,
      updatedBy: req.user._id,
    });

    await parcel.save();
    await parcel.populate([
      { path: 'sender', select: 'name email phone' },
      { path: 'originHub', select: 'name code city' },
      { path: 'destinationHub', select: 'name code city' },
    ]);

    parcelEvents.emit(EVENTS.PARCEL_STATUS_UPDATED, { parcel, previousStatus });
    if (status === 'cancelled') {
      parcelEvents.emit(EVENTS.PARCEL_CANCELLED, parcel);
    }

    res.json({ parcel });
  }
);

// PATCH /api/parcels/:id/cancel - Sender cancels a booked parcel
router.patch('/:id/cancel', authGuard, async (req, res) => {
  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) {
    return res.status(404).json({ message: 'Parcel not found' });
  }

  const isOwner = parcel.sender.toString() === req.user._id.toString();
  const isStaff = ['agent', 'admin'].includes(req.user.role);

  if (!isOwner && !isStaff) {
    return res.status(403).json({ message: 'Not authorized to cancel this parcel' });
  }

  if (parcel.status !== 'booked') {
    return res.status(400).json({
      message: 'Only parcels in "booked" status can be cancelled',
    });
  }

  parcel.status = 'cancelled';
  parcel.history.push({
    status: 'cancelled',
    note: 'Parcel cancelled by user',
    updatedBy: req.user._id,
  });

  await parcel.save();
  parcelEvents.emit(EVENTS.PARCEL_CANCELLED, parcel);

  res.json({ parcel });
});

module.exports = router;
