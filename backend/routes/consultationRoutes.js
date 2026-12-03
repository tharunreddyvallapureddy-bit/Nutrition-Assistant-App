const express = require('express');
const Consultation = require('../models/Consultation');
const { protect } = require('../middleware/authMiddleware');
const { NUTRITIONISTS, EDUCATIONAL_ARTICLES } = require('../data/seedData');

const router = express.Router();

// GET /api/consultations/directory
router.get('/directory', (req, res) => {
  res.json({
    nutritionists: NUTRITIONISTS,
    articles: EDUCATIONAL_ARTICLES,
  });
});

// GET /api/consultations
router.get('/', protect, async (req, res) => {
  try {
    const consultations = await Consultation.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ consultations });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch consultations' });
  }
});

// POST /api/consultations
router.post('/', protect, async (req, res) => {
  try {
    const { nutritionistId, preferredDate, goalSummary, shareLogsConsent } = req.body;
    if (!nutritionistId || !preferredDate || !goalSummary) {
      return res.status(400).json({ message: 'nutritionistId, preferredDate, and goalSummary are required' });
    }

    const pro = NUTRITIONISTS.find((n) => n.id === nutritionistId);
    if (!pro) return res.status(404).json({ message: 'Nutritionist not found' });

    const consultation = await Consultation.create({
      user: req.user._id,
      nutritionistId: pro.id,
      nutritionistName: pro.name,
      specialty: pro.specialty,
      preferredDate,
      goalSummary,
      shareLogsConsent: Boolean(shareLogsConsent),
      status: 'pending',
    });

    res.status(201).json({ consultation });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to request consultation' });
  }
});

// PATCH /api/consultations/:id/status
router.patch('/:id/status', protect, async (req, res) => {
  try {
    const { status } = req.body;
    const consultation = await Consultation.findOne({ _id: req.params.id, user: req.user._id });
    if (!consultation) return res.status(404).json({ message: 'Consultation not found' });

    if (['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) {
      consultation.status = status;
    }
    await consultation.save();
    res.json({ consultation });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to update consultation status' });
  }
});

module.exports = router;
