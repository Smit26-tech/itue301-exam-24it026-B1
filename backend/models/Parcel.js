const mongoose = require('mongoose');

const PARCEL_STATUSES = [
  'booked',
  'picked_up',
  'in_transit',
  'out_for_delivery',
  'delivered',
  'cancelled',
];

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: PARCEL_STATUSES,
      required: true,
    },
    note: {
      type: String,
      trim: true,
      default: '',
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const parcelSchema = new mongoose.Schema(
  {
    trackingId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
    },
    recipientName: {
      type: String,
      required: [true, 'Recipient name is required'],
      trim: true,
    },
    recipientPhone: {
      type: String,
      required: [true, 'Recipient phone is required'],
      trim: true,
    },
    recipientAddress: {
      type: String,
      required: [true, 'Recipient address is required'],
      trim: true,
    },
    originHub: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hub',
      required: [true, 'Origin hub is required'],
    },
    destinationHub: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hub',
      required: [true, 'Destination hub is required'],
    },
    weightKg: {
      type: Number,
      required: [true, 'Weight is required'],
      min: [0.1, 'Weight must be at least 0.1 kg'],
    },
    parcelType: {
      type: String,
      enum: ['standard', 'express', 'fragile', 'documents'],
      default: 'standard',
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: PARCEL_STATUSES,
      default: 'booked',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    history: {
      type: [statusHistorySchema],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Parcel', parcelSchema);
module.exports.PARCEL_STATUSES = PARCEL_STATUSES;
