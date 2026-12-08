const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

const authGuard = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authorization token missing or malformed' });
  }

  const token = authHeader.split(' ')[1];
  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  const user = await Customer.findById(decoded.id);
  if (!user) {
    return res.status(401).json({ message: 'User belonging to this token no longer exists' });
  }

  req.user = user;
  next();
};

module.exports = authGuard;
