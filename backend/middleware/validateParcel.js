const mongoose = require('mongoose');

const ALLOWED_TYPES = ['standard', 'express', 'fragile', 'documents'];

const validateParcel = (req, res, next) => {
  const {
    recipientName,
    recipientPhone,
    recipientAddress,
    originHub,
    destinationHub,
    weightKg,
    parcelType,
  } = req.body;

  const errors = [];

  if (!recipientName || typeof recipientName !== 'string' || !recipientName.trim()) {
    errors.push('recipientName is required');
  }
  if (!recipientPhone || typeof recipientPhone !== 'string' || !recipientPhone.trim()) {
    errors.push('recipientPhone is required');
  }
  if (!recipientAddress || typeof recipientAddress !== 'string' || !recipientAddress.trim()) {
    errors.push('recipientAddress is required');
  }
  if (!originHub || !mongoose.Types.ObjectId.isValid(originHub)) {
    errors.push('Valid originHub ID is required');
  }
  if (!destinationHub || !mongoose.Types.ObjectId.isValid(destinationHub)) {
    errors.push('Valid destinationHub ID is required');
  }
  if (originHub && destinationHub && originHub === destinationHub) {
    errors.push('originHub and destinationHub must be different');
  }

  const parsedWeight = Number(weightKg);
  if (Number.isNaN(parsedWeight) || parsedWeight < 0.1) {
    errors.push('weightKg must be a number of at least 0.1');
  }

  if (parcelType && !ALLOWED_TYPES.includes(parcelType)) {
    errors.push(`parcelType must be one of: ${ALLOWED_TYPES.join(', ')}`);
  }

  if (errors.length > 0) {
    return res.status(400).json({ message: 'Validation failed', errors });
  }

  next();
};

module.exports = validateParcel;
