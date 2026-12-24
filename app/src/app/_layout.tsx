import { Gelasio_700Bold } from '@expo-google-fonts/gelasio';
import { PTMono_400Regular } from '@expo-google-fonts/pt-mono';
import { PTSans_400Regular, PTSans_700Bold } from '@expo-google-fonts/pt-sans';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { SavedProvider } from '../saved';
import { color } from '../theme';

export default function Layout() {
  const [loaded, error] = useFonts({ Gelasio_700Bold, PTMono_400Regular, PTSans_400Regular, PTSans_700Bold });
  if (!loaded && !error) return null;

  return (
    <SafeAreaProvider>
      <SavedProvider>
        <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: color.white }}>
          <StatusBar style="dark" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.white } }} />
        </SafeAreaView>
      </SavedProvider>
    </SafeAreaProvider>
  );
}
