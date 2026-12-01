const express    = require('express');
const router     = express.Router();
const bcrypt     = require('bcryptjs');
const jwt        = require('jsonwebtoken');
const { Resend } = require('resend');
const resend = new Resend(process.env.RESEND_API_KEY);
const User       = require('../models/User');
const auth       = require('../middleware/auth');

// POST /auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, gender, language } = req.body;

    const existingName = await User.findOne({ name });
if (existingName) {
  return res.status(400).json({ 
    message: 'Το username υπάρχει ήδη!',
    messageEn: 'Username already exists!'
  });
}

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Ο χρήστης υπάρχει ήδη!' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      gender:   gender   || 'male',
      language: language || 'en',
    });
    await newUser.save();

    const token = jwt.sign(
      { userId: newUser._id },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.status(201).json({
      message: '✅ Χρήστης δημιουργήθηκε!',
      token,
      user: {
        _id:      newUser._id,
        name:     newUser.name,
        email:    newUser.email,
        gender:   newUser.gender,
        language: newUser.language,
      }
    });
  } catch (err) {
    res.status(500).json({ message: '❌ Σφάλμα server', error: err });
  }
});

// POST /auth/login
router.post('/login', async (req, res) => {
  try {
    const { name, password } = req.body;
    console.log('login called:', { name, password });
    const user = await User.findOne({ name });
    console.log('user found:', !!user);
    if (!user) {
      return res.status(400).json({ message: 'Λάθος username ή password!' });
    }

    console.log('password from request:', password);
    console.log('password from db:', user.password);

    const isMatch = await bcrypt.compare(password, user.password);
    
    if (!isMatch) {
      return res.status(400).json({ message: 'Λάθος username ή password!' });
    }

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.json({
      message: '✅ Συνδέθηκες!',
      token,
      user: {
        _id:              user._id,
        name:             user.name,
        email:            user.email,
        gender:           user.gender,
        language:         user.language,
        religiousMode:    user.religiousMode,
        selectedHobbies:  user.selectedHobbies,
        overallLevel:     user.overallLevel,
        overallXp:        user.overallXp,
        streak:           user.streak,
        categoryProgress: user.categoryProgress,
        weightGoal:       user.weightGoal,
        initialWeight:    user.initialWeight,
        targetWeight:     user.targetWeight,
      }
    });
  } catch (err) {
    res.status(500).json({ message: '❌ Σφάλμα server', error: err });
  }
});

// GET /auth/me
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: '❌ Σφάλμα server', error: err });
  }
});

// PUT /auth/update
router.put('/update', auth, async (req, res) => {
console.log('UPDATE called, body:', req.body);
  try {
    const { language, gender, religiousMode, selectedHobbies } = req.body;
    const updateFields = {};
if (language        !== undefined) updateFields.language        = language;
if (gender          !== undefined) updateFields.gender          = gender;
if (religiousMode   !== undefined) updateFields.religiousMode   = religiousMode;
if (selectedHobbies !== undefined) updateFields.selectedHobbies = selectedHobbies;
await User.findByIdAndUpdate(req.userId, { $set: updateFields });
    res.json({ message: '✅ Χρήστης ενημερώθηκε!' });
  } catch (err) {
    res.status(500).json({ message: '❌ Σφάλμα server', error: err });
  }
});

// POST /auth/forgot-password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: 'Δεν βρέθηκε χρήστης με αυτό το email.' });
    }

    // Δημιούργησε 6ψήφιο OTP
    const otp    = Math.floor(100000 + Math.random() * 900000).toString();
    const hashed = await bcrypt.hash(otp, 10);

    await User.findByIdAndUpdate(user._id, {
  resetOtp:       hashed,
  resetOtpExpiry: new Date(Date.now() + 10 * 60 * 1000),
});

   await resend.emails.send({
  from: 'onboarding@resend.dev',
  to:   user.email,
  subject: 'Password Reset Code',
  html: `
    <div style="font-family: Arial, sans-serif; max-width: 400px; margin: auto; padding: 24px; background: #1e1e2e; border-radius: 16px; color: #ffffff;">
      <h2 style="color: #a78bfa;">🔐 Ascendify</h2>
      <p>Ο κωδικός επαναφοράς password σου είναι:</p>
      <h1 style="color: #a78bfa; letter-spacing: 8px; text-align: center;">${otp}</h1>
      <p style="color: #9ca3af; font-size: 13px;">Ισχύει για 10 λεπτά. Αν δεν το ζήτησες εσύ, αγνόησε αυτό το email.</p>
    </div>
  `,
});

    res.json({ message: '✅ Κωδικός στάλθηκε στο email σου!' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '❌ Σφάλμα server', error: err });
  }
});

// POST /auth/reset-password
router.post('/reset-password', async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
console.log('reset-password called:', { email, otp, newPassword });
const user = await User.findOne({ email });
console.log('user found:', !!user);
   

    if (!user || !user.resetOtp || !user.resetOtpExpiry) {
      return res.status(400).json({ message: 'Μη έγκυρο αίτημα.' });
    }

    if (new Date() > user.resetOtpExpiry) {
      return res.status(400).json({ message: 'Ο κωδικός έχει λήξει.' });
    }

    console.log('otp received:', otp);
console.log('resetOtp in db:', user.resetOtp);
console.log('expiry:', user.resetOtpExpiry);
const isMatch = await bcrypt.compare(otp, user.resetOtp);
console.log('isMatch:', isMatch);
    if (!isMatch) {
      return res.status(400).json({ message: 'Λάθος κωδικός.' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
await User.findByIdAndUpdate(user._id, {
  password:       hashedPassword,
  resetOtp:       null,
  resetOtpExpiry: null,
});
    console.log('New password saved:', user.password);
    res.json({ message: '✅ Το password άλλαξε επιτυχώς!' });
  } catch (err) {
    res.status(500).json({ message: '❌ Σφάλμα server', error: err });
  }
});
// PUT /auth/update-hobbies
router.put('/update-hobbies', auth, async (req, res) => {
  try {
    const { selectedHobbies } = req.body;
    const user = await User.findById(req.userId);

    if (!selectedHobbies || !Array.isArray(selectedHobbies)) {
      return res.status(400).json({ message: 'Μη έγκυρα χόμπι.' });
    }

    // Max 6 χόμπι
    if (selectedHobbies.length > 6) {
      return res.status(400).json({ message: 'Max 6 χόμπι επιτρέπονται.' });
    }

    // Έλεγξε αν έγινε αλλαγή (όχι απλά αρχική επιλογή)
    const isFirstTime = !user.selectedHobbies || user.selectedHobbies.length === 0;

    if (!isFirstTime) {
      // Βρες ποια χόμπι άλλαξαν
      const removed = user.selectedHobbies.filter(h => !selectedHobbies.includes(h));
      const added   = selectedHobbies.filter(h => !user.selectedHobbies.includes(h));
      const changes = Math.max(removed.length, added.length);

      if (changes > 0) {
        // Έλεγξε αν είμαστε στην ίδια εβδομάδα
        const now         = new Date();
        const currentWeek = Math.floor(now.getTime() / (7 * 24 * 60 * 60 * 1000));

        if (user.lastHobbyChangeWeek === currentWeek && user.hobbyChangesThisWeek >= 1) {
          return res.status(400).json({ 
            message: 'Μπορείς να αλλάξεις χόμπι μόνο 1 φορά την εβδομάδα.',
            limitReached: true,
          });
        }

        // Ενημέρωσε το counter
        if (user.lastHobbyChangeWeek !== currentWeek) {
          user.hobbyChangesThisWeek = 1;
          user.lastHobbyChangeWeek  = currentWeek;
        } else {
          user.hobbyChangesThisWeek += 1;
        }
      }
    }

    await User.findByIdAndUpdate(req.userId, {
  $set: {
    selectedHobbies,
    hobbyChangesThisWeek: user.hobbyChangesThisWeek,
    lastHobbyChangeWeek:  user.lastHobbyChangeWeek,
  }
});
    res.json({ message: '✅ Χόμπι ενημερώθηκαν!', selectedHobbies: user.selectedHobbies });
  } catch (err) {
    res.status(500).json({ message: '❌ Σφάλμα server', error: err });
  }
});

module.exports = router;