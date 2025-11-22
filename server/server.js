const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const Session = require('./models/Session');

// Initialize App
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' })); // Increased limit for potential resume data

// MongoDB Connection
// NOTE: In production, use process.env.MONGODB_URI
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/askmyresume';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('MongoDB Connected Successfully'))
  .catch(err => console.error('MongoDB Connection Error:', err));

// --- Routes ---

// GET: Retrieve all sessions (sorted by date desc)
app.get('/api/sessions', async (req, res) => {
  try {
    const sessions = await Session.find().sort({ date: -1 });
    res.json(sessions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET: Retrieve specific session
app.get('/api/sessions/:id', async (req, res) => {
  try {
    const session = await Session.findOne({ sessionId: req.params.id });
    if (!session) return res.status(404).json({ message: 'Session not found' });
    res.json(session);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST: Create or Update Session
app.post('/api/sessions', async (req, res) => {
  try {
    const sessionData = req.body;
    
    // upsert: true will create if not exists, update if it does
    const updatedSession = await Session.findOneAndUpdate(
      { sessionId: sessionData.sessionId },
      sessionData,
      { new: true, upsert: true, runValidators: true }
    );
    
    res.json(updatedSession);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`Node.js Server running on port ${PORT}`);
});