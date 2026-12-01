const express  = require('express');
const router   = express.Router();
const auth     = require('../middleware/auth');
const Feedback = require('../models/Feedback');

// POST /feedback
router.post('/', auth, async (req, res) => {
  try {
    const { type, message } = req.body;
    const feedback = new Feedback({ userId: req.userId, type, message });
    await feedback.save();
    res.status(201).json({ message: '✅ Feedback καταχωρήθηκε!' });
  } catch (err) {
    res.status(500).json({ message: '❌ Σφάλμα server', error: err });
  }
});

// GET /feedback/all
router.get('/all', async (req, res) => {
  try {
    const feedbacks = await Feedback.find()
      .sort({ createdAt: -1 })
      .populate('userId', 'name');
    res.json(feedbacks);
  } catch (err) {
    res.status(500).json({ message: '❌ Σφάλμα server', error: err });
  }
});


module.exports = router;