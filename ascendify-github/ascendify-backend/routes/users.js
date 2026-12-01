const express  = require('express');
const router   = express.Router();
const User     = require('../models/User');
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const auth     = require('../middleware/auth');

// POST /users/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Έλεγξε αν υπάρχει ήδη
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Ο χρήστης υπάρχει ήδη!' });
    }

    // Κρυπτογράφησε το password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Δημιούργησε χρήστη
    const newUser = new User({ name, email, password: hashedPassword });
    await newUser.save();

    res.status(201).json({ message: '✅ Χρήστης δημιουργήθηκε!' });
  } catch (err) {
    res.status(500).json({ message: '❌ Σφάλμα server', error: err });
  }
});

// POST /users/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Βρες τον χρήστη
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Λάθος email ή password!' });
    }

    // Έλεγξε το password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Λάθος email ή password!' });
    }

    // Δημιούργησε JWT token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({ message: '✅ Συνδέθηκες!', token, user });
  } catch (err) {
    res.status(500).json({ message: '❌ Σφάλμα server', error: err });
  }
});

router.post('/reset-streak', auth, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.userId, { streak: 0 });
    res.json({ message: 'Streak reset' });
  } catch (err) {
    res.status(500).json({ message: 'Error' });
  }
});


router.post('/last-weight-check', auth, async (req, res) => {
  try {
    const { lastWeightCheck } = req.body;
    await User.findByIdAndUpdate(req.userId, { lastWeightCheck });
    res.json({ message: 'OK' });
  } catch (err) {
    res.status(500).json({ message: 'Error' });
  }
});



module.exports = router;