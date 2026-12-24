import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import { type ComponentProps, type ReactNode, useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { color, type } from '../theme';

export type IconName = ComponentProps<typeof MaterialIcons>['name'];
export const Icon = MaterialIcons;

export function IconButton({ icon, label, onPress, active }: { icon: IconName; label: string; onPress: () => void; active?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.icon, (active || pressed) && { backgroundColor: color.sage }]}>
      <Icon name={icon} size={22} color={color.emerald} />
    </Pressable>
  );
}

export function Button({ title, icon, onPress, style }: { title: string; icon?: IconName; onPress: () => void; style?: object }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.button, style, pressed && { opacity: 0.85 }]}>
      {icon && <Icon name={icon} size={18} color={color.white} />}
      <Text style={[type.label, { color: color.white }]}>{title}</Text>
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

  const bar = (width: number | `${number}%`, height: number, accent?: boolean) => (
    <View style={{ width, height, borderRadius: 6, backgroundColor: accent ? color.skeletonAccent : color.skeleton }} />
  );

  return (
    <Animated.View accessibilityLabel="Loading stories" style={{ flex: 1, opacity }}>
      <View style={{ flex: 1, backgroundColor: color.skeleton }} />
      <View style={{ paddingHorizontal: 20, paddingBottom: 24, gap: 10 }}>
        {bar(112, 20, true)}
        {bar('100%', 28)}
        {bar('80%', 28)}
        {bar('100%', 16)}
        {bar('100%', 16)}
        {bar('92%', 16)}
        {bar('75%', 16)}
        {bar(136, 16)}
        <View style={{ flexDirection: 'row', gap: 12, marginTop: 48 }}>
          <View style={{ flex: 1, height: 48, borderRadius: 24, backgroundColor: color.skeleton }} />
          {bar(48, 48)}
          {bar(48, 48)}
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  icon: {
    width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center',
    backgroundColor: color.alabaster, borderWidth: 1, borderColor: color.sage,
  },
  button: {
    minHeight: 48, borderRadius: 24, paddingHorizontal: 24, gap: 8, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', backgroundColor: color.emerald,
  },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: color.emerald },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 20, paddingVertical: 12,
    borderBottomWidth: 1, borderColor: color.sage,
  },
  message: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 20 },
  center: { textAlign: 'center' },
});
