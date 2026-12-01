const mongoose = require('mongoose');

const categoryProgressSchema = new mongoose.Schema({
  level: { type: Number, default: 1 },
  xp:    { type: Number, default: 0 },
}, { _id: false });

const weightEntrySchema = new mongoose.Schema({
  weight: { type: Number, required: true },
  date:   { type: Date,   default: Date.now },
}, { _id: false });

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  email:    { type: String, required: true, unique: true },
  password: { type: String, required: true },

  // Profile
  gender:          { type: String, enum: ['male', 'female'], default: 'male' },
  language:        { type: String, enum: ['en', 'el'],       default: 'en'   },
  religiousMode:   { type: Boolean, default: false },
  selectedHobbies: [{ type: String }],

  // Overall
  overallLevel: { type: Number, default: 1 },
  overallXp:    { type: Number, default: 0 },


  // Streak
  streak:      { type: Number, default: 0    },
  bestStreak:  { type: Number, default: 0    },
  lastActive: { type: String, default: null },

  // Category Progress
  categoryProgress: {
  body:         { type: categoryProgressSchema, default: () => ({ level: 1, xp: 0 }) },
  mind:         { type: categoryProgressSchema, default: () => ({ level: 1, xp: 0 }) },
  productivity: { type: categoryProgressSchema, default: () => ({ level: 1, xp: 0 }) },
  social:       { type: categoryProgressSchema, default: () => ({ level: 1, xp: 0 }) },
  appearance:   { type: categoryProgressSchema, default: () => ({ level: 1, xp: 0 }) },
  hobbies:      { type: categoryProgressSchema, default: () => ({ level: 1, xp: 0 }) },
},

  // Weight
  weightGoal:    { type: String, enum: ['bulking', 'cutting', 'maintenance', 'fatLoss'], default: null },
  initialWeight: { type: Number, default: null },
  targetWeight:  { type: Number, default: null },
  weightHistory: [weightEntrySchema],

  // Achievements & Badges
  unlockedAchievements: [{ type: String }],
  unlockedBadges:       [{ type: String }],
  
  resetOtp:       { type: String,  default: null },
  resetOtpExpiry: { type: Date,    default: null },
  hobbyChangesThisWeek: { type: Number, default: 0    },
  lastHobbyChangeWeek:  { type: Number, default: null },
  lastWeightCheck: { type: String, default: null },

}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);