import { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { translations } from '../constants/translations';

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [language,        setLanguageState]        = useState('en');
  const [religiousMode,   setReligiousModeState]   = useState(false);
  const [gender,          setGenderState]          = useState(null);
  const [selectedHobbies, setSelectedHobbies]      = useState([]);

  useEffect(() => {
    loadFromStorage();
  }, []);

  const loadFromStorage = async () => {
    try {
      const storedHobbies   = await AsyncStorage.getItem('selectedHobbies');
      const storedLanguage  = await AsyncStorage.getItem('language');
      const storedReligious = await AsyncStorage.getItem('religiousMode');
      const storedGender    = await AsyncStorage.getItem('gender');

      if (storedHobbies)   setSelectedHobbies(JSON.parse(storedHobbies));
      if (storedLanguage)  setLanguageState(storedLanguage);
      if (storedReligious) setReligiousModeState(storedReligious === 'true');
      if (storedGender)    setGenderState(storedGender);
    } catch (e) {
      console.error('Error loading storage:', e);
    }
  };

  const setLanguage = async (lang) => {
    setLanguageState(lang);
    await AsyncStorage.setItem('language', lang);
  };

  const setReligiousMode = async (mode) => {
    setReligiousModeState(mode);
    await AsyncStorage.setItem('religiousMode', mode.toString());
  };

  const setGender = async (g) => {
    setGenderState(g);
    await AsyncStorage.setItem('gender', g);
  };

  const t = (key) => translations[language][key] || key;

  return (
    <LanguageContext.Provider value={{ 
      language,        setLanguage,
      religiousMode,   setReligiousMode,
      gender,          setGender,
      selectedHobbies, setSelectedHobbies,
      t,
    }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);