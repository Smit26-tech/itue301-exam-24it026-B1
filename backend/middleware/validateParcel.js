const ALLOWED_SERVICES = ['standard', 'express'];

const validateParcel = (req, res, next) => {
  const { originHub, destinationCity, weightKg, serviceType } = req.body;
  const errors = [];

  if (!originHub || typeof originHub !== 'string' || !originHub.trim()) {
    errors.push('originHub is required');
  }

  if (!destinationCity || typeof destinationCity !== 'string' || !destinationCity.trim()) {
    errors.push('destinationCity is required');
  }

  const parsedWeight = Number(weightKg);
  if (Number.isNaN(parsedWeight) || parsedWeight <= 0) {
    errors.push('weightKg must be a number greater than 0');
  }

  if (serviceType && !ALLOWED_SERVICES.includes(serviceType)) {
    errors.push('serviceType must be standard or express');
  }

  if (errors.length > 0) {
    return res.status(400).json({ message: 'Validation failed', errors });
  }

  next();
};

module.exports = validateParcel;
