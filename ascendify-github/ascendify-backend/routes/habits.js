const express = require('express');
const router  = express.Router();
const Habit   = require('../models/Habit');
const User    = require('../models/User');

// GET /habits/:userId → Πάρε τις συνήθειες ενός χρήστη
router.get('/:userId', async (req, res) => {
  try {
    const habits = await Habit.find({ userId: req.params.userId });
    res.json(habits);
  } catch (err) {
    res.status(500).json({ message: '❌ Σφάλμα server', error: err });
  }
});

// POST /habits → Πρόσθεσε συνήθεια
router.post('/', async (req, res) => {
  try {
    const { userId, name, xpReward } = req.body;
    const newHabit = new Habit({ userId, name, xpReward });
    await newHabit.save();
    res.status(201).json({ message: '✅ Συνήθεια προστέθηκε!', habit: newHabit });
  } catch (err) {
    res.status(500).json({ message: '❌ Σφάλμα server', error: err });
  }
});

// PUT /habits/:id/complete → Ολοκλήρωσε συνήθεια + πρόσθεσε XP
router.put('/:id/complete', async (req, res) => {
  try {
    const habit = await Habit.findById(req.params.id);
    if (!habit) return res.status(404).json({ message: 'Δεν βρέθηκε!' });

    habit.completed = true;
    await habit.save();

    // Πρόσθεσε XP στον χρήστη
    const user = await User.findById(habit.userId);
    user.xp += habit.xpReward;
    if (user.xp >= 100) {
      user.level += 1;
      user.xp = 0;
    }
    await user.save();

    res.json({ message: '✅ Συνήθεια ολοκληρώθηκε!', user });
  } catch (err) {
    res.status(500).json({ message: '❌ Σφάλμα server', error: err });
  }
});

module.exports = router;