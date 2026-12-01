import { createContext, useContext, useState, useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api, setUnauthorizedHandler } from '../services/api';
import ToastNotification from '../components/ToastNotification';
import { useLanguage } from './LanguageContext';

const UserContext = createContext();

const ACHIEVEMENTS_DATA = {
  streak7:        { icon: 'flame',            color: '#f97316', title: 'On Fire',              titleEl: 'Φωτιά'                      },
  streak30:       { icon: 'flame',            color: '#f97316', title: 'Unstoppable',          titleEl: 'Ακατάβλητος'                },
  streak50:       { icon: 'flame',            color: '#f97316', title: 'The Grind',            titleEl: 'Το Πείσμα'                  },
  streak100:      { icon: 'flame',            color: '#f97316', title: 'Legendary Streak',     titleEl: 'Θρυλικό Streak'             },
  habit1:         { icon: 'checkmark-circle', color: '#a78bfa', title: 'First Step',           titleEl: 'Πρώτο Βήμα'                 },
  habit100:       { icon: 'checkmark-circle', color: '#a78bfa', title: 'Centurion',            titleEl: 'Εκατόνταρχος'               },
  habit500:       { icon: 'checkmark-circle', color: '#a78bfa', title: 'Veteran',              titleEl: 'Βετεράνος'                  },
  habit1000:      { icon: 'checkmark-circle', color: '#a78bfa', title: 'Habit Machine',        titleEl: 'Μηχανή Συνηθειών'           },
  perfect1:       { icon: 'star',             color: '#f0e68c', title: 'Perfect Day',          titleEl: 'Τέλεια Μέρα'                },
  perfect7:       { icon: 'star',             color: '#f0e68c', title: 'Perfect Week',         titleEl: 'Τέλεια Εβδομάδα'            },
  perfect30:      { icon: 'star',             color: '#f0e68c', title: 'Perfect Month',        titleEl: 'Τέλειος Μήνας'              },
  allround5:      { icon: 'shield',           color: '#a78bfa', title: 'All Rounder',          titleEl: 'Ολοκληρωμένος'              },
  allround10:     { icon: 'shield',           color: '#a78bfa', title: 'Well Rounded',         titleEl: 'Πολύπλευρος'                },
  ascended:       { icon: 'shield',           color: '#a78bfa', title: 'Ascended',             titleEl: 'Ανυψωμένος'                 },
  maxedout:       { icon: 'trophy',           color: '#f1c40f', title: 'Maxed Out',            titleEl: 'Στο Μέγιστο'                },
  xp1000:         { icon: 'flash',            color: '#f59e0b', title: 'Power Up',             titleEl: 'Ανέβασμα Δύναμης'           },
  xp10000:        { icon: 'flash',            color: '#f59e0b', title: 'XP Hunter',            titleEl: 'Κυνηγός XP'                 },
  xpexplosion:    { icon: 'flash',            color: '#f59e0b', title: 'XP Explosion',         titleEl: 'Έκρηξη XP'                  },
  overachiever:   { icon: 'flash',            color: '#f59e0b', title: 'Overachiever',         titleEl: 'Υπεραποδοτικός'             },
  socialbutterfly:{ icon: 'people',           color: '#3b82f6', title: 'Social Butterfly',     titleEl: 'Κοινωνική Πεταλούδα'        },
  aestheticguru:  { icon: 'color-palette',    color: '#ec4899', title: 'Aesthetic Guru',       titleEl: 'Αισθητικός Γκουρού'         },
  bookworm:       { icon: 'book',             color: '#8b5cf6', title: 'Bookworm',             titleEl: 'Βιβλιοφάγος'                },
  ironwill:       { icon: 'barbell',          color: '#10b981', title: 'Iron Will',            titleEl: 'Σιδερένια Θέληση'           },
  sidehustle:     { icon: 'musical-notes',    color: '#f97316', title: 'Side Hustle',          titleEl: 'Πάθος'                      },
  allin:          { icon: 'apps',             color: '#10b981', title: 'All In',               titleEl: 'Όλα Μέσα'                   },
  combackkid:     { icon: 'arrow-up-circle',  color: '#10b981', title: 'Comeback Kid',         titleEl: 'Επιστροφή'                  },
  consistency:    { icon: 'trending-up',      color: '#f0e68c', title: 'Consistency King',     titleEl: 'Βασιλιάς Συνέπειας'         },
  nodaysoff:      { icon: 'calendar',         color: '#ef4444', title: 'No Days Off',          titleEl: 'Χωρίς Διακοπές'             },
  habitcoll:      { icon: 'grid',             color: '#a78bfa', title: 'Habit Collector',      titleEl: 'Συλλέκτης Συνηθειών'        },
  dedicated:      { icon: 'heart',            color: '#ef4444', title: 'Dedicated',            titleEl: 'Αφοσιωμένος'                },
  mindful:        { icon: 'leaf',             color: '#8b5cf6', title: 'Mindful',              titleEl: 'Ενσυνείδητος'               },
};

export function UserProvider({ children }) {
  const { setGender } = useLanguage();
  const [token,            setToken]            = useState(null);
  const [user,             setUser]             = useState(null);
  const [categoryProgress, setCategoryProgress] = useState({
    body:         { level: 1, xp: 0 },
    mind:         { level: 1, xp: 0 },
    productivity: { level: 1, xp: 0 },
    social:       { level: 1, xp: 0 },
    appearance:   { level: 1, xp: 0 },
    hobbies:      { level: 1, xp: 0 },
  });
  const [overallLevel,  setOverallLevel]  = useState(1);
  const [overallXp,     setOverallXp]     = useState(0);
  const [streak,        setStreak]        = useState(0);
  const [last7,         setLast7]         = useState([]);
  const [todayXp,       setTodayXp]       = useState(0);
  const [todayHabits,   setTodayHabits]   = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [statsLoaded,   setStatsLoaded]   = useState(false);
  const [toast,         setToast]         = useState(null);
  const [language,      setLanguage]      = useState('en');

  const toastQueue     = useRef([]);
  const isShowingToast = useRef(false);

    useEffect(() => {
    loadUserData();
  }, []);

  useEffect(() => {
    AsyncStorage.getItem('language').then(lang => {
      if (lang) setLanguage(lang);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      logout();
    });
  }, []);

  

  const showNextToast = () => {
    if (toastQueue.current.length === 0) {
      isShowingToast.current = false;
      return;
    }
    isShowingToast.current = true;
    const next = toastQueue.current.shift();
    setToast(next);
  };

  const queueToast = (toastData) => {
    toastQueue.current.push(toastData);
    if (!isShowingToast.current) showNextToast();
  };

  const handleAchievements = (newAchievements, currentUser) => {
    if (!newAchievements || newAchievements.length === 0) return;
    const alreadyUnlocked = currentUser?.unlockedAchievements || [];
    newAchievements.forEach((id, index) => {
      if (alreadyUnlocked.includes(id)) return;
      const ach = ACHIEVEMENTS_DATA[id];
      if (!ach) return;
      setTimeout(() => {
        queueToast({
          type:        'achievement',
          title:       language === 'en' ? ach.title : ach.titleEl,
          description: language === 'en' ? 'Achievement Unlocked!' : 'Επίτευγμα Ξεκλειδώθηκε!',
          icon:        ach.icon,
          iconColor:   ach.color,
        });
      }, index * 3000);
    });
  };

  const loadUserData = async () => {
    try {
      const storedToken = await AsyncStorage.getItem('token');
      const storedUser  = await AsyncStorage.getItem('user');

      if (storedToken && storedUser) {
        const parsedUser = JSON.parse(storedUser);
        setToken(storedToken);
        setUser(parsedUser);
        setCategoryProgress(parsedUser.categoryProgress || categoryProgress);
        setOverallLevel(parsedUser.overallLevel || 1);
        setStreak(parsedUser.streak || 0);
        await refreshStats(storedToken);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const refreshStats = async (tkn) => {
    try {
      const t = tkn || token;

      const stats = await api.getStats(t);
      if (stats.categoryProgress) {
        setCategoryProgress(stats.categoryProgress);
        setOverallLevel(stats.overallLevel);
        setLast7(stats.last7 || []);

        const now      = new Date();
        const today    = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
        const todayDay = stats.last7?.find(d => d.date === today);
        setTodayXp(todayDay?.xp || 0);
      }

      const todayRes = await api.getTodayHabits(t);
      if (Array.isArray(todayRes)) setTodayHabits(todayRes);

      const userRes = await api.getUser(t);
      if (userRes._id) {
        setUser(userRes);
        await AsyncStorage.setItem('user', JSON.stringify(userRes));

        const yesterday = (() => {
          const d = new Date();
          d.setDate(d.getDate() - 1);
          return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        })();

        const lastActive = userRes.lastActive;
        console.log('lastActive:', lastActive);
        console.log('yesterday:', yesterday);
        console.log('streak:', userRes.streak);
        console.log('lastActive < yesterday:', lastActive < yesterday);

        if (userRes.streak > 0 && lastActive && lastActive < yesterday) {
  setStreak(0);
  await api.resetStreak(t);
} else {
  setStreak(userRes.streak || 0);
}
      }
    } catch (e) {
      console.error(e);
    } finally {
      setStatsLoaded(true);
    }
  };

  const completeHabit = async (habitId, title, category, xp, date, localDate) => {
    try {
      const res = await api.completeHabit(token, { habitId, title, category, xp, date, localDate });
      if (res.newLevel !== undefined) {
        setCategoryProgress(prev => ({
          ...prev,
          [category]: { level: res.newLevel, xp: res.newXp },
        }));
        setOverallLevel(res.overallLevel);
        setStreak(res.streak);
        setTodayXp(prev => prev + xp);
        setTodayHabits(prev => [...prev, { habitId, category }]);

        if (res.newAchievements?.length > 0) {
          handleAchievements(res.newAchievements, user);
          setUser(prev => ({
            ...prev,
            unlockedAchievements: [
              ...(prev?.unlockedAchievements || []),
              ...res.newAchievements,
            ],
          }));
        }
      }
      return res;
    } catch (e) {
      console.error(e);
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('user');
      await AsyncStorage.removeItem('userId');
      await AsyncStorage.removeItem('lastLogin');
      await AsyncStorage.removeItem('weightHistory');
      await AsyncStorage.removeItem('lastWeightCheck');
      await AsyncStorage.removeItem('language');
      await AsyncStorage.removeItem('gender');
      await AsyncStorage.removeItem('religiousMode');
      await AsyncStorage.removeItem('selectedHobbies');
      await AsyncStorage.removeItem('onboarding_home');
      await AsyncStorage.removeItem('onboarding_stats');
      await AsyncStorage.removeItem('onboarding_profile');
      await AsyncStorage.removeItem('onboarding_badges');
      await AsyncStorage.removeItem('onboarding_achievements');
      await AsyncStorage.removeItem('onboarding_category_body');
      await AsyncStorage.removeItem('onboarding_category_mind');
      await AsyncStorage.removeItem('onboarding_category_productivity');
      await AsyncStorage.removeItem('onboarding_category_social');
      await AsyncStorage.removeItem('onboarding_category_appearance');
      await AsyncStorage.removeItem('onboarding_category_hobbies');
    } catch (e) {
      console.error(e);
    } finally {
      setToken(null);
      setUser(null);
      setCategoryProgress({
        body:         { level: 1, xp: 0 },
        mind:         { level: 1, xp: 0 },
        productivity: { level: 1, xp: 0 },
        social:       { level: 1, xp: 0 },
        appearance:   { level: 1, xp: 0 },
        hobbies:      { level: 1, xp: 0 },
      });
      setOverallLevel(1);
      setStreak(0);
      setLast7([]);
      setTodayXp(0);
      setTodayHabits([]);
      setToast(null);
      setStatsLoaded(false);
      toastQueue.current = [];
    }
  };

  const setUserToken = async (newToken, newUser) => {
  setToken(newToken);
  setUser(newUser);
  await AsyncStorage.setItem('token', newToken);
  await AsyncStorage.setItem('user', JSON.stringify(newUser));
  await setGender(newUser?.gender || 'male');
  await refreshStats(newToken);
};

  const streakAtRisk = todayHabits.length < 5 && streak > 0;

  const todayFocus = Object.entries(categoryProgress).reduce((lowest, [key, val]) => {
    return val.level < lowest.level ? { key, level: val.level } : lowest;
  }, { key: 'body', level: Infinity }).key;

  const getEmojiForXp = (xp) => {
    if (xp >= 300) return '⭐';
    if (xp >= 200) return '🔥';
    if (xp >= 100) return '💪';
    if (xp >= 40)  return '😐';
    if (xp > 0)    return '💀';
    return null;
  };

  const weekEmojis = last7.map(d => getEmojiForXp(d.xp));

  return (
    <UserContext.Provider value={{
      token, user, loading, statsLoaded,
      categoryProgress, overallLevel, overallXp,
      streak, streakAtRisk,
      last7, todayXp, todayHabits,
      todayFocus, weekEmojis,
      completeHabit, refreshStats, logout,
      setUserToken,
    }}>
      {children}
      <ToastNotification
        visible={!!toast}
        type={toast?.type}
        title={toast?.title}
        description={toast?.description}
        icon={toast?.icon}
        iconColor={toast?.iconColor}
        onHide={() => {
          setToast(null);
          setTimeout(showNextToast, 500);
        }}
      />
    </UserContext.Provider>
  );
}

export const useUser = () => useContext(UserContext);