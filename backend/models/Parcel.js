const mongoose = require('mongoose');
const crypto = require('crypto');

const PARCEL_STATUSES = [
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

const SERVICE_TYPES = ['standard', 'express'];

const parcelSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: [true, 'Customer ID is required'],
  },
  originHub: {
    type: String,
    required: [true, 'Origin hub is required'],
    trim: true,
  },
  destinationCity: {
    type: String,
    required: [true, 'Destination city is required'],
    trim: true,
  },
  weightKg: {
    type: Number,
    required: [true, 'Weight is required'],
    validate: {
      validator: (value) => typeof value === 'number' && value > 0,
      message: 'weightKg must be greater than 0',
    },
  },
  serviceType: {
    type: String,
    enum: {
      values: SERVICE_TYPES,
      message: 'serviceType must be standard or express',
    },
    default: 'standard',
    required: [true, 'Service type is required'],
  },
  status: {
    type: String,
    enum: {
      values: PARCEL_STATUSES,
      message: 'Invalid parcel status',
    },
    default: 'booked',
  },
  charge: {
    type: Number,
    required: [true, 'Charge is required'],
    min: [0, 'Charge cannot be negative'],
  },
  trackingId: {
    type: String,
    required: [true, 'Tracking ID is required'],
    unique: true,
    uppercase: true,
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

parcelSchema.pre('validate', function () {
  if (!this.trackingId) {
    const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
    this.trackingId = `SP-${randomPart}`;
  }
});

parcelSchema.index({ customerId: 1, createdAt: -1 });

module.exports = mongoose.model('Parcel', parcelSchema);
module.exports.PARCEL_STATUSES = PARCEL_STATUSES;
module.exports.SERVICE_TYPES = SERVICE_TYPES;
