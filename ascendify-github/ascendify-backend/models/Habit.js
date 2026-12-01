const mongoose = require('mongoose');

const HabitSchema = new mongoose.Schema({
  userId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  category: { type: String, enum: ['body', 'mind', 'productivity', 'social', 'appearance', 'hobbies'], required: true },
  habitId:  { type: String, required: true },
  title:    { type: String, required: true },
  xp:       { type: Number, required: true },
  date:     { type: String, required: true }, // format: 'YYYY-MM-DD'
  completedAt: { type: Date, default: Date.now },
}, { timestamps: true });

HabitSchema.index({ userId: 1, date: 1 });
HabitSchema.index({ userId: 1, category: 1, date: 1 });

module.exports = mongoose.model('Habit', HabitSchema);