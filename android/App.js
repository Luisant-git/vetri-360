import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LanguageProvider } from './src/i18n/LanguageContext';
import SplashScreen from './src/screens/SplashScreen';
import AuthScreen from './src/screens/auth/AuthScreen';
import StudentApp from './src/screens/student/StudentApp';
import TeamApp from './src/screens/team/TeamApp';

const STORAGE_KEY = 'vetri360_mobile_user';

export default function App() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [splashDone, setSplashDone] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) setUser(JSON.parse(raw));
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const handleSignIn = (nextUser) => {
    setUser(nextUser);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser)).catch(() => {});
  };

  const handleSignOut = () => {
    setUser(null);
    AsyncStorage.removeItem(STORAGE_KEY).catch(() => {});
  };

  if (!ready || !splashDone) {
    return (
      <SafeAreaProvider>
        <StatusBar style="light" />
        <SplashScreen onFinish={() => setSplashDone(true)} />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <LanguageProvider>
        <StatusBar style="light" />
        {!user ? (
          <AuthScreen onSignIn={handleSignIn} />
        ) : user.role === 'team' || user.role === 'admin' ? (
          <TeamApp user={user} onSignOut={handleSignOut} />
        ) : (
          <StudentApp user={user} onUpdateUser={handleSignIn} onSignOut={handleSignOut} />
        )}
      </LanguageProvider>
    </SafeAreaProvider>
  );
}
