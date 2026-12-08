require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const Hub = require('./models/Hub');
const requestLogger = require('./middleware/requestLogger');
const errorHandler = require('./middleware/errorHandler');
const { registerNotificationListeners } = require('./listeners/notificationListener');

const authRoutes = require('./routes/authRoutes');
const hubRoutes = require('./routes/hubRoutes');
const parcelRoutes = require('./routes/parcelRoutes');

const app = express();

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
    exposedHeaders: ['X-Cache'],
  })
);
app.use(express.json());
app.use(requestLogger);

// Event listeners
registerNotificationListeners();

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.originalUrl} not found` });
});

// Error handler
app.use(errorHandler);

const SAMPLE_HUBS = [
  {
    name: 'Mumbai Hub',
    city: 'Mumbai',
    address: 'Andheri East, Mumbai 400069',
    isOperational: true,
  },
  {
    name: 'Delhi Hub',
    city: 'Delhi',
    address: 'Okhla Phase II, New Delhi 110020',
    isOperational: true,
  },
  {
    name: 'Bengaluru Hub',
    city: 'Bengaluru',
    address: 'Electronic City, Bengaluru 560100',
    isOperational: true,
  },
  {
    name: 'Ahmedabad Hub',
    city: 'Ahmedabad',
    address: 'SG Highway, Ahmedabad 380015',
    isOperational: false,
  },
];

const seedSampleHubs = async () => {
  for (const sample of SAMPLE_HUBS) {
    const existing = await Hub.findOne({ name: sample.name });
    if (!existing) {
      await Hub.create(sample);
    } else if (!existing.address) {
      existing.address = sample.address;
      existing.isOperational = sample.isOperational;
      await existing.save();
    }
  }
  console.log('Sample hubs verified');
};

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    await seedSampleHubs();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
