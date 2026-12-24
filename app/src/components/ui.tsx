import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import { type ComponentProps, type ReactNode, useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { color, type } from '../theme';

export type IconName = ComponentProps<typeof MaterialIcons>['name'];
export const Icon = MaterialIcons;

export function IconButton({ icon, label, onPress, active, onColor }: { icon: IconName; label: string; onPress: () => void; active?: boolean; onColor?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.icon, onColor && { backgroundColor: color.shade }, active && { backgroundColor: color.tag }, pressed && styles.pressed]}>
      <Icon name={icon} size={22} color={active ? color.tagInk : onColor ? color.white : color.ink} />
    </Pressable>
  );
}

export function Button({ title, icon, onPress, style, light }: { title: string; icon?: IconName; onPress: () => void; style?: object; light?: boolean }) {
  const ink = light ? color.ink : color.white;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.button, light && { backgroundColor: color.white }, style, pressed && styles.pressed]}>
      {icon && <Icon name={icon} size={18} color={ink} />}
      <Text style={[type.label, { color: ink }]}>{title}</Text>
    </Pressable>
  );
}

export function Brand() {
  return (
    <View style={styles.bar}>
      <Pressable accessibilityRole="button" accessibilityLabel="About WhatsToday" onPress={() => router.push('/about')} style={styles.brand}>
        <View style={styles.dot} />
        <Text style={type.brand}>WhatsToday</Text>
      </Pressable>
      <IconButton icon="bookmark-border" label="Open saved stories" onPress={() => router.push('/saved')} />
    </View>
  );
}

export function ScreenHeader({ title, right }: { title: string; right?: ReactNode }) {
  return (
    <View style={styles.header}>
      <IconButton icon="arrow-back" label="Back to feed" onPress={() => router.back()} />
      <Text accessibilityRole="header" style={[type.brand, { flex: 1 }]}>{title}</Text>
      {right}
    </View>
  );
}

export function Message({ art, title, body, action }: { art: ReactNode; title: string; body: string; action?: ReactNode }) {
  return (
    <View style={styles.message}>
      {art}
      <Text style={[type.brand, styles.center]}>{title}</Text>
      <Text style={[type.body, styles.center, { maxWidth: 260 }]}>{body}</Text>
      {action}
    </View>
  );
}

export function Skeleton() {
  const [opacity] = useState(() => new Animated.Value(1));
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.55, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  const bar = (width: number | `${number}%`, height: number) => (
    <View style={{ width, height, borderRadius: 999, backgroundColor: color.surface }} />
  );

  return (
    <Animated.View accessibilityLabel="Loading stories" style={{ flex: 1, opacity, padding: 14, paddingBottom: 30 }}>
      <View style={{ flex: 1, borderRadius: 32, backgroundColor: color.skeleton, justifyContent: 'flex-end', padding: 20, gap: 12 }}>
        {bar(112, 22)}
        {bar('100%', 28)}
        {bar('75%', 28)}
        {bar('100%', 14)}
        {bar('90%', 14)}
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
          <View style={{ flex: 1 }}>{bar('100%', 48)}</View>
          {bar(48, 48)}
          {bar(48, 48)}
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  icon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: color.surface },
  button: {
    minHeight: 48, borderRadius: 24, paddingHorizontal: 24, gap: 8, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', backgroundColor: color.ink,
  },
  pressed: { opacity: 0.8, transform: [{ scale: 0.96 }] },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48 },
  dot: { width: 14, height: 14, borderRadius: 5, backgroundColor: color.coral, transform: [{ rotate: '18deg' }] },
  header: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 20, paddingVertical: 12 },
  message: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 20 },
  center: { textAlign: 'center' },
});
