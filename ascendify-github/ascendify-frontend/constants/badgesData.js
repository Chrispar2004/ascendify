// constants/badgesData.js

export const BADGE_LEVELS = [
  { level: 1,  tier: 'bronze',   color: '#cd7f32', stroke: '#8b4513', innerColor: '#b87333' },
  { level: 5,  tier: 'silver',   color: '#909090', stroke: '#606060', innerColor: '#c0c0c0' },
  { level: 10, tier: 'gold',     color: '#daa520', stroke: '#b8860b', innerColor: '#ffd700' },
  { level: 15, tier: 'platinum', color: '#4a90a4', stroke: '#2c6e82', innerColor: '#7ec8d8' },
  { level: 20, tier: 'diamond',  color: '#1a5276', stroke: '#154360', innerColor: '#2980b9' },
  { level: 30, tier: 'legendary',color: '#4a235a', stroke: '#2c1540', innerColor: '#6c3483' },
];

export const BADGES = {
  body: {
    color:  '#10b981',
    names:  ['Rookie', 'Athlete', 'Warrior', 'Champion', 'Titan', 'Legend'],
    namesEl:['Αρχάριος', 'Αθλητής', 'Πολεμιστής', 'Πρωταθλητής', 'Τιτάνας', 'Θρύλος'],
    icon:   'dumbbell',
  },
  mind: {
    color:  '#7c3aed',
    names:  ['Curious', 'Thinker', 'Scholar', 'Sage', 'Philosopher', 'Enlightened'],
    namesEl:['Περίεργος', 'Στοχαστής', 'Μελετητής', 'Σοφός', 'Φιλόσοφος', 'Φωτισμένος'],
    icon:   'book',
  },
  productivity: {
    color:  '#f59e0b',
    names:  ['Active', 'Focused', 'Driven', 'Achiever', 'Visionary', 'Mastermind'],
    namesEl:['Δραστήριος', 'Συγκεντρωμένος', 'Αποφασισμένος', 'Επιτυχημένος', 'Οραματιστής', 'Διορατικός'],
    icon:   'lightning',
  },
  social: {
    color:  '#3b82f6',
    names:  ['Friendly', 'Connected', 'Influencer', 'Leader', 'Mentor', 'Icon'],
    namesEl:['Φιλικός', 'Συνδεδεμένος', 'Επιδραστικός', 'Ηγέτης', 'Μέντορας', 'Είδωλο'],
    icon:   'heart',
  },
  appearance: {
    color:  '#ef4444',
    names:  ['Aware', 'Groomed', 'Refined', 'Elegant', 'Flawless', 'Iconic'],
    namesEl:['Συνειδητός', 'Περιποιημένος', 'Εκλεπτυσμένος', 'Κομψός', 'Άψογος', 'Εμβληματικός'],
    icon:   'crystal',
  },
  hobbies: {
    color:  '#f97316',
    names:  ['Explorer', 'Enthusiast', 'Creator', 'Artisan', 'Master', 'Virtuoso'],
    namesEl:['Εξερευνητής', 'Ενθουσιώδης', 'Δημιουργός', 'Τεχνίτης', 'Μαέστρος', 'Βιρτουόζος'],
    icon:   'guitar',
  },
  general: {
  color:   '#a78bfa',
  names:   ['Newcomer', 'Rising', 'Ascender', 'Elite', 'Vanguard', 'Ascended'],
  namesEl: ['Νεοφερμένος', 'Ανερχόμενος', 'Ανεβαίνων', 'Ελίτ', 'Κορυφαίος', 'Ανυψωμένος'],
  icon:    'flame',
},
};