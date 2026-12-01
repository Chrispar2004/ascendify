const express = require('express');
const router  = express.Router();
const auth    = require('../middleware/auth');
const User    = require('../models/User');

// POST /weight/checkin
router.post('/checkin', auth, async (req, res) => {
  try {
    const { weight } = req.body;
    const user       = await User.findById(req.userId);

    await User.findByIdAndUpdate(req.userId, {
  $push: { weightHistory: { weight, date: new Date() } }
});

    res.json({ message: '✅ Βάρος καταχωρήθηκε!', weightHistory: user.weightHistory });
  } catch (err) {
    res.status(500).json({ message: '❌ Σφάλμα server', error: err });
  }
});

// GET /weight/history
router.get('/history', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    res.json(user.weightHistory);
  } catch (err) {
    res.status(500).json({ message: '❌ Σφάλμα server', error: err });
  }
});

// PUT /weight/goal
router.put('/goal', auth, async (req, res) => {
  try {
    const { weightGoal, initialWeight, targetWeight } = req.body;
    const user = await User.findById(req.userId);

    await User.findByIdAndUpdate(req.userId, {
  $set: { weightGoal, initialWeight, targetWeight }
});

    res.json({ message: '✅ Στόχος αποθηκεύτηκε!' });
  } catch (err) {
    res.status(500).json({ message: '❌ Σφάλμα server', error: err });
  }
});

module.exports = router;