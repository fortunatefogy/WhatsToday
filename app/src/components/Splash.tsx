import * as SplashScreen from 'expo-splash-screen';
import { useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet } from 'react-native';
import { color, type } from '../theme';

const SIZE = 200; // the native splash imageWidth in app.json, so the handover does not jump

// Takes over from the native splash: the spark turns, the name rises, then the feed fades in.
export function Splash() {
  const [done, setDone] = useState(false);
  const [[spin, name, fade]] = useState(() => [new Animated.Value(0), new Animated.Value(0), new Animated.Value(1)]);

  const start = async () => {
    const still = await AccessibilityInfo.isReduceMotionEnabled().catch(() => false);
    await SplashScreen.hideAsync().catch(() => {});
    const step = (value: Animated.Value, toValue: number, duration: number) =>
      Animated.timing(value, { toValue, duration: still ? 0 : duration, easing: Easing.out(Easing.cubic), useNativeDriver: true });
    Animated.sequence([step(spin, 1, 700), step(name, 1, 400), Animated.delay(600), step(fade, 0, 300)])
      .start(() => setDone(true));
  };

  if (done) return null;
  return (
    <Animated.View style={[styles.page, { opacity: fade }]}>
      <Animated.Image
        source={require('../../assets/splash-icon.png')}
        fadeDuration={0}
        onLoad={start}
        onError={start}
        style={{
          width: SIZE,
          height: SIZE,
          transform: [
            { rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) },
            { scale: spin.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.2, 1] }) },
          ],
        }}
      />
      <Animated.Text
        style={[type.brand, styles.name, { opacity: name, transform: [{ translateY: name.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] }]}>
        WhatsToday
      </Animated.Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  page: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', backgroundColor: color.bg },
  // Placed under the spark without moving it off centre.
  name: { position: 'absolute', top: '50%', marginTop: SIZE / 2, fontSize: 34, lineHeight: 42 },
});
