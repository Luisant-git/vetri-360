import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TRANSLATIONS } from './translations';

const LANG_KEY = 'vetri360_mobile_lang';

const LanguageContext = createContext({
  lang: 'en',
  setLang: () => { },
  toggleLang: () => { },
  t: (key, vars) => key,
});

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState('en');

  useEffect(() => {
    AsyncStorage.getItem(LANG_KEY)
      .then((saved) => {
        if (saved === 'en' || saved === 'ta') setLangState(saved);
      })
      .catch(() => { });
  }, []);

  const setLang = (next) => {
    setLangState(next);
    AsyncStorage.setItem(LANG_KEY, next).catch(() => { });
  };

  const toggleLang = () => setLang(lang === 'en' ? 'ta' : 'en');

  const value = useMemo(() => {
    const dict = TRANSLATIONS[lang] || TRANSLATIONS.en;
    const t = (key, vars) => {
      let str = dict[key] ?? TRANSLATIONS.en[key] ?? key;
      if (vars && typeof str === 'string') {
        Object.keys(vars).forEach((k) => {
          str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), String(vars[k]));
        });
      }
      return str;
    };
    return { lang, setLang, toggleLang, t };
  }, [lang]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
