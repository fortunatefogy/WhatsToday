import { PlusJakartaSans_500Medium, PlusJakartaSans_700Bold, PlusJakartaSans_800ExtraBold } from '@expo-google-fonts/plus-jakarta-sans';
import { useFonts } from 'expo-font';
import * as Notifications from 'expo-notifications';
import { router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { startBackground } from '../background';
import { Splash } from '../components/Splash';
import { SavedProvider } from '../saved';
import { color } from '../theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function Layout() {
  const [loaded, error] = useFonts({ PlusJakartaSans_500Medium, PlusJakartaSans_700Bold, PlusJakartaSans_800ExtraBold });
  const ready = loaded || !!error;
  const tapped = Notifications.useLastNotificationResponse();

  useEffect(() => {
    startBackground().catch((e) => console.warn(e));
  }, []);

  useEffect(() => {
    const data = tapped?.notification.request.content.data;
    if (!ready || !data?.id) return;
    router.push({ pathname: '/open', params: { kind: String(data.kind), id: String(data.id) } });
    Notifications.clearLastNotificationResponse();
  }, [tapped, ready]);

  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <SavedProvider>
        <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: color.bg }}>
          <StatusBar style="dark" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.bg } }} />
        </SafeAreaView>
        <Splash />
      </SavedProvider>
    </SafeAreaProvider>
  );
}
