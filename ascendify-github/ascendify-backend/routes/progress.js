const express = require('express');
const router  = express.Router();
const auth    = require('../middleware/auth');
const User    = require('../models/User');
const Habit   = require('../models/Habit');

const getXpForLevel = (lvl) => {
  if (lvl <= 5)  return 100;
  if (lvl <= 10) return 250;
  if (lvl <= 20) return 500;
  if (lvl <= 30) return 1000;
  return 2000;
};

const getLocalDate = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};

const checkAchievements = async (userId, user, allHabits, todayHabits, dailyXp) => {
  const newAchievements = [];
  const unlocked        = user.unlockedAchievements || [];

  const unlock = (id) => {
    if (!unlocked.includes(id)) {
      unlocked.push(id);
      newAchievements.push(id);
    }
  };

  const totalHabits = allHabits.length;
  const totalXp     = allHabits.reduce((s, h) => s + h.xp, 0);

  if (totalHabits >= 1)    unlock('habit1');
  if (totalHabits >= 100)  unlock('habit100');
  if (totalHabits >= 500)  unlock('habit500');
  if (totalHabits >= 1000) unlock('habit1000');

  if (totalXp >= 1000)  unlock('xp1000');
  if (totalXp >= 10000) unlock('xp10000');

  if (dailyXp >= 150) unlock('overachiever');
  if (dailyXp >= 200) unlock('xpexplosion');

  if (user.streak >= 7)   unlock('streak7');
  if (user.streak >= 30)  unlock('streak30');
  if (user.streak >= 50)  unlock('streak50');
  if (user.streak >= 100) unlock('streak100');

  // ✅ xpByDay για perfect days
  const xpByDay = {};
  allHabits.forEach(h => { xpByDay[h.date] = (xpByDay[h.date] || 0) + h.xp; });
  const perfectDays = Object.values(xpByDay).filter(xp => xp >= 300).length;
  if (perfectDays >= 1)  unlock('perfect1');
  if (perfectDays >= 30) unlock('perfect30');

  // ✅ perfect7 με xpByDay
  const perfectDates = Object.entries(xpByDay).filter(([_, xp]) => xp >= 300).map(([d]) => d).sort();
  let maxConsec = 0, curConsec = 0, prevD = null;
  perfectDates.forEach(d => {
    if (prevD) {
      const diff = (new Date(d) - new Date(prevD)) / 86400000;
      curConsec  = diff === 1 ? curConsec + 1 : 1;
    } else { curConsec = 1; }
    maxConsec = Math.max(maxConsec, curConsec);
    prevD = d;
  });
  if (maxConsec >= 7) unlock('perfect7');

  const catLevels = Object.values(user.categoryProgress).map(c => c.level);
  if (catLevels.every(l => l >= 5))  unlock('allround5');
  if (catLevels.every(l => l >= 10)) unlock('allround10');

  if (user.overallLevel >= 20) unlock('ascended');
  if (catLevels.some(l => l >= 30)) unlock('maxedout');

  const todayCats = new Set(todayHabits.map(h => h.category));
  if (todayCats.size >= 6) unlock('allin');

  const allCats = new Set(allHabits.map(h => h.category));
  if (allCats.size >= 6) unlock('habitcoll');

  const catDays = {};
  allHabits.forEach(h => {
    if (!catDays[h.category]) catDays[h.category] = new Set();
    catDays[h.category].add(h.date);
  });
  if ((catDays['social']?.size     || 0) >= 30) unlock('socialbutterfly');
  if ((catDays['appearance']?.size || 0) >= 30) unlock('aestheticguru');
  if ((catDays['mind']?.size       || 0) >= 30) unlock('bookworm');
  if ((catDays['mind']?.size       || 0) >= 30) unlock('mindful');
  if ((catDays['body']?.size       || 0) >= 30) unlock('ironwill');
  if ((catDays['hobbies']?.size    || 0) >= 30) unlock('sidehustle');

  // ✅ combackkid με xpByDay
  const sortedDates = Object.keys(xpByDay).sort();
  for (let i = 1; i < sortedDates.length; i++) {
    const diff = (new Date(sortedDates[i]) - new Date(sortedDates[i-1])) / 86400000;
    if (diff >= 7) { unlock('combackkid'); break; }
  }

  if (user.createdAt) {
    const daysSince = (new Date() - new Date(user.createdAt)) / 86400000;
    if (daysSince >= 365) unlock('dedicated');
  }

  if (maxConsec >= 365) unlock('nodaysoff');

  const todayStr2   = getLocalDate();
  const monthStart  = `${todayStr2.substring(0, 7)}-01`;
  const monthHabits = allHabits.filter(h => h.date >= monthStart && h.date <= todayStr2);
  const monthByDay  = {};
  monthHabits.forEach(h => { monthByDay[h.date] = (monthByDay[h.date] || 0) + 1; });
  const now2         = new Date();
  const monthConsist = Object.values(monthByDay).filter(c => c >= 5).length / now2.getDate();
  if (monthConsist >= 0.9) unlock('consistency');

  user.unlockedAchievements = unlocked;
  return newAchievements;
};

// POST /progress/complete-habit
router.post('/complete-habit', auth, async (req, res) => {
  try {
    const { habitId, title, category, xp, localDate } = req.body;
    const userId    = req.userId;
    const todayDate = localDate || getLocalDate();
  
    const existing = await Habit.findOne({ userId, habitId, date: todayDate });
    if (existing) {
      return res.status(400).json({ message: 'Η συνήθεια έχει ήδη ολοκληρωθεί σήμερα!' });
    }

    const habit = new Habit({ userId, habitId, title, category, xp, date: todayDate });
    await habit.save();

    const user        = await User.findById(userId);
    const catProgress = user.categoryProgress[category];
    let   newXp       = catProgress.xp + xp;
    let   newLevel    = catProgress.level;
    const xpNeeded    = getXpForLevel(newLevel);

    let leveledUp = false;
    if (newXp >= xpNeeded) {
      newXp    -= xpNeeded;
      newLevel += 1;
      leveledUp = true;
    } 

    user.categoryProgress[category].xp    = newXp;
    user.categoryProgress[category].level = newLevel;
    user.markModified('categoryProgress');
    console.log('Saving categoryProgress:', JSON.stringify(user.categoryProgress));

    const levels      = Object.values(user.categoryProgress).map(c => c.level);
    user.overallLevel = Math.floor(levels.reduce((a, b) => a + b, 0) / 4);

    const todayStr   = getLocalDate();
const lastActive = user.lastActive 
  ? (typeof user.lastActive === 'string' 
    ? user.lastActive 
    : user.lastActive.toISOString().split('T')[0])
  : null;
const yesterday = (() => {
  const d = new Date(todayDate);
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
})();


  const todayHabitsCount = await Habit.countDocuments({ userId, date: todayDate });
console.log('todayStr:', todayStr);
console.log('lastActive:', lastActive);
console.log('yesterday:', yesterday);
console.log('todayHabitsCount:', todayHabitsCount);
console.log('match yesterday:', lastActive === yesterday);


if (!lastActive || (lastActive !== todayStr && lastActive < todayStr)) {
  if (lastActive && lastActive !== yesterday) {
    user.streak = 0;
  }
  user.lastActive = todayDate;
}


const todayHabitsAfter = todayHabitsCount + 1;
if (todayHabitsAfter === 6) {
  user.streak += 1;
  if (user.streak > (user.bestStreak || 0)) {
    user.bestStreak = user.streak;
  }
}

    console.log('todayStr:', todayStr);
console.log('lastActive:', lastActive);
console.log('yesterday:', yesterday);
console.log('todayHabitsCount:', todayHabitsCount);
console.log('match yesterday:', lastActive === yesterday);

    const allHabits   = await Habit.find({ userId });
    const todayHabits = await Habit.find({ userId, date: todayDate });
    const xpByDay     = {};
    allHabits.forEach(h => { xpByDay[h.date] = (xpByDay[h.date] || 0) + h.xp; });
    const dailyXp         = xpByDay[todayDate] || 0;
    const newAchievements = await checkAchievements(userId, user, allHabits, todayHabits, dailyXp);

    await User.findByIdAndUpdate(userId, {
  $set: {
    [`categoryProgress.${category}.xp`]:    newXp,
    [`categoryProgress.${category}.level`]: newLevel,
    overallLevel: user.overallLevel,
    streak:       user.streak,
    bestStreak:   user.bestStreak,
    lastActive:   user.lastActive,
    unlockedAchievements: user.unlockedAchievements,
  }
});

    res.json({
      message:         '✅ Συνήθεια ολοκληρώθηκε!',
      leveledUp,
      newLevel,
      newXp,
      streak:          user.streak,
      overallLevel:    user.overallLevel,
      newAchievements,
    });

  } catch (err) {
    res.status(500).json({ message: '❌ Σφάλμα server', error: err });
  }
});

// GET /progress/today
router.get('/today', auth, async (req, res) => {
  try {
    const today = req.query.localDate || getLocalDate();
    const habits = await Habit.find({ userId: req.userId, date: today });
    res.json(habits);
  } catch (err) {
    res.status(500).json({ message: '❌ Σφάλμα server', error: err });
  }
});

// GET /progress/stats
router.get('/stats', auth, async (req, res) => {
  try {
    const user   = await User.findById(req.userId);
    const habits = await Habit.find({ userId: req.userId });

    const totalHabits = habits.length;
    const totalXp     = habits.reduce((sum, h) => sum + h.xp, 0);

    const byCategory = {};
    habits.forEach(h => {
      byCategory[h.category] = (byCategory[h.category] || 0) + 1;
    });

    const last7 = [];
for (let i = 6; i >= 0; i--) {
  const d = new Date();
  d.setHours(d.getHours() + 3);
  d.setDate(d.getDate() - i);
  const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const day  = habits.filter(h => h.date === date);
  last7.push({
    date,
    xp:     day.reduce((sum, h) => sum + h.xp, 0),
    habits: day.length,
  });
}
    res.json({
      totalHabits,
      totalXp,
      byCategory,
      last7,
      streak:           user.streak,
      overallLevel:     user.overallLevel,
      categoryProgress: user.categoryProgress,
    });
  } catch (err) {
    res.status(500).json({ message: '❌ Σφάλμα server', error: err });
  }
});

// GET /progress/consistency
router.get('/consistency', auth, async (req, res) => {
  try {
    const todayStr    = getLocalDate();
    const now         = new Date();
    const totalDays   = now.getDate();
    const firstDayStr = `${todayStr.substring(0, 7)}-01`;

    const habits = await Habit.find({
      userId: req.userId,
      date:   { $gte: firstDayStr, $lte: todayStr },
    });

    const byDay = {};
habits.forEach(h => { byDay[h.date] = (byDay[h.date] || 0) + 1; });

const consistentDays = Object.values(byDay).filter(count => count >= 5).length;

// Βρες την πρώτη μέρα που έκανε habit τον μήνα
const sortedDates = Object.keys(byDay).sort();
const firstDay    = sortedDates.length > 0 ? new Date(sortedDates[0]) : new Date();
const today2      = new Date();
const daysSinceFirst = Math.floor((today2 - firstDay) / 86400000) + 1;

const consistency = daysSinceFirst > 0 ? Math.round((consistentDays / daysSinceFirst) * 100) : 0;

    res.json({ consistency, consistentDays, totalDays });
  } catch (err) {
    res.status(500).json({ message: '❌ Σφάλμα server', error: err });
  }
});

// GET /progress/detailed-stats
router.get('/detailed-stats', auth, async (req, res) => {
  try {
    const todayStr = req.query.localDate || getLocalDate();
    const now      = new Date(todayStr);
    const monthStartStr = `${todayStr.substring(0, 7)}-01`;

    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay() + (now.getDay() === 0 ? -6 : 1));
    const weekStartStr = `${weekStart.getFullYear()}-${String(weekStart.getMonth() + 1).padStart(2, '0')}-${String(weekStart.getDate()).padStart(2, '0')}`;

    const allHabits = await Habit.find({ userId: req.userId });

    const filterByDate     = (from, to) => allHabits.filter(h => h.date >= from && h.date <= to);
    const countPerfectDays = (habits) => {
  const xpByDay = {};
  habits.forEach(h => { xpByDay[h.date] = (xpByDay[h.date] || 0) + h.xp; });
  return Object.values(xpByDay).filter(xp => xp >= 300).length;
};

    const todayHabits = filterByDate(todayStr, todayStr);
    const weekHabits  = filterByDate(weekStartStr, todayStr);
    const monthHabits = filterByDate(monthStartStr, todayStr);

    const periodStats = {
      today: {
        xp:          todayHabits.reduce((s, h) => s + h.xp, 0),
        habits:      todayHabits.length,
        perfectDays: countPerfectDays(todayHabits),
      },
      week: {
        xp:          weekHabits.reduce((s, h) => s + h.xp, 0),
        habits:      weekHabits.length,
        perfectDays: countPerfectDays(weekHabits),
      },
      month: {
        xp:          monthHabits.reduce((s, h) => s + h.xp, 0),
        habits:      monthHabits.length,
        perfectDays: countPerfectDays(monthHabits),
      },
    };

    const last7 = [];
for (let i = 6; i >= 0; i--) {
  const d = new Date(now);
  d.setHours(d.getHours() + 3);
  d.setDate(d.getDate() - i);
  const date        = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const day         = allHabits.filter(h => h.date === date);
      const dayOfWeek   = d.getDay();
      const dayLabels   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
      const dayLabelsEl = ['Κυρ','Δευ','Τρι','Τετ','Πεμ','Παρ','Σαβ'];
      last7.push({
        day:   dayLabels[dayOfWeek],
        dayEl: dayLabelsEl[dayOfWeek],
        xp:    day.reduce((s, h) => s + h.xp, 0),
        date,
      });
    }

    const byCategory = {};
    monthHabits.forEach(h => {
      byCategory[h.category] = (byCategory[h.category] || 0) + 1;
    });

    const firstDayOfMonth   = new Date(now.getFullYear(), now.getMonth(), 1);
    const firstDayOfWeekIdx = (firstDayOfMonth.getDay() + 6) % 7;
    const daysInMonth       = now.getDate();
    const heatmap           = [];

    for (let i = 0; i < firstDayOfWeekIdx; i++) heatmap.push(-1);

    for (let i = 1; i <= daysInMonth; i++) {
      const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      const count   = allHabits.filter(h => h.date === dateStr).length;
      let level = 0;
      if (count >= 13)     level = 4;
      else if (count >= 8) level = 3;
      else if (count >= 4) level = 2;
      else if (count >= 1) level = 1;
      heatmap.push(level);
    }

    const streakHistory = [];
    const monthLabels   = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const monthLabelsEl = ['Ιαν','Φεβ','Μαρ','Απρ','Μαϊ','Ιουν','Ιουλ','Αυγ','Σεπ','Οκτ','Νοε','Δεκ'];

    for (let i = 4; i >= 0; i--) {
      const d       = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const mStart  = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
      const mEnd    = new Date(d.getFullYear(), d.getMonth() + 1, 0);
      const mEndStr = `${mEnd.getFullYear()}-${String(mEnd.getMonth() + 1).padStart(2, '0')}-${String(mEnd.getDate()).padStart(2, '0')}`;

      const mHabits = allHabits.filter(h => h.date >= mStart && h.date <= mEndStr);
      const byDay   = {};
      mHabits.forEach(h => { byDay[h.date] = (byDay[h.date] || 0) + 1; });
      const daysWithStreak = Object.entries(byDay)
        .filter(([_, count]) => count >= 5)
        .map(([date]) => date)
        .sort();

      let maxStreak = 0, curStreak = 0, prevDate = null;
      daysWithStreak.forEach(dateStr => {
        if (prevDate) {
          const diff = (new Date(dateStr) - new Date(prevDate)) / 86400000;
          curStreak  = diff === 1 ? curStreak + 1 : 1;
        } else { curStreak = 1; }
        maxStreak = Math.max(maxStreak, curStreak);
        prevDate  = dateStr;
      });

      streakHistory.push({
        label:   monthLabels[d.getMonth()],
        labelEl: monthLabelsEl[d.getMonth()],
        days:    maxStreak,
      });
    }

    const xpByDayAll = {};
    allHabits.forEach(h => { xpByDayAll[h.date] = (xpByDayAll[h.date] || 0) + h.xp; });
    const perfectDays = Object.values(xpByDayAll).filter(xp => xp >= 300).length;

    const xpByDay      = {};
    allHabits.forEach(h => { xpByDay[h.date] = (xpByDay[h.date] || 0) + h.xp; });
    const bestDayEntry = Object.entries(xpByDay).sort((a, b) => b[1] - a[1])[0];
    const bestDayXP    = bestDayEntry ? bestDayEntry[1] : 0;
    const bestDayDate  = bestDayEntry ? bestDayEntry[0] : '-';

    const byCategoryAll    = {};
    allHabits.forEach(h => { byCategoryAll[h.category] = (byCategoryAll[h.category] || 0) + 1; });
    const favCatEntry      = Object.entries(byCategoryAll).sort((a, b) => b[1] - a[1])[0];
    const favoriteCategory = favCatEntry ? favCatEntry[0] : '-';

    const habitCount = {};
    allHabits.forEach(h => {
      habitCount[h.habitId] = { count: (habitCount[h.habitId]?.count || 0) + 1, title: h.title };
    });
    const mostCompleted = Object.values(habitCount).sort((a, b) => b.count - a.count)[0];

    const user = await User.findById(req.userId).lean();

    res.json({
      streak: user.streak,
      periodStats,
      last7,
      byCategory,
      heatmap,
      streakHistory,
      personalRecords: {
        bestStreak:         user.bestStreak,
        totalPerfectDays: perfectDays,
        bestDayXP,
        bestDayDate,
        favoriteCategory,
        mostCompletedHabit: mostCompleted?.title || '-',
        mostCompletedCount: mostCompleted?.count || 0,
      },
    });

  } catch (err) {
    res.status(500).json({ message: '❌ Σφάλμα server', error: err });
  }
});

module.exports = router;