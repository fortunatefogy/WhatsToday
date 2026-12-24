import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { color, font } from '../theme';

const initials = (name: string) =>
  (name.match(/[A-Z]/g) ?? [name[0]]).slice(0, 2).join('');

export function StoryImage({ uri, source, small }: { uri: string | null; source: string; small?: boolean }) {
  const [failed, setFailed] = useState<string | null>(null);

  if (uri && uri !== failed)
    return (
      <Image
        source={uri}
        recyclingKey={uri}
        contentFit="cover"
        transition={200}
        onError={() => setFailed(uri)}
        accessible={false}
        style={StyleSheet.absoluteFill}
      />
    );

  return (
    <View style={[StyleSheet.absoluteFill, styles.back]}>
      {!small && (
        <>
          <View style={[styles.shape, { width: 240, height: 240, borderRadius: 120, top: -60, right: -50, backgroundColor: color.coral, opacity: 0.9 }]} />
          <View style={[styles.shape, { width: 200, height: 200, borderRadius: 100, bottom: -30, left: -30, backgroundColor: color.white, opacity: 0.14 }]} />
          <View style={[styles.shape, { width: 84, height: 84, borderRadius: 18, top: 60, left: 50, backgroundColor: color.tag, opacity: 0.9, transform: [{ rotate: '-12deg' }] }]} />
        </>
      )}
      <View style={[styles.badge, small && { width: 40, height: 40 }]}>
        <Text style={styles.initials}>{initials(source)}</Text>
      </View>
      {!small && <Text style={styles.name}>{source}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  back: { backgroundColor: color.ink, alignItems: 'center', justifyContent: 'center', gap: 8, overflow: 'hidden' },
  shape: { position: 'absolute' },
  badge: { width: 56, height: 56, borderRadius: 16, backgroundColor: color.shade, alignItems: 'center', justifyContent: 'center' },
  initials: { fontFamily: font.bold, fontSize: 16, color: color.white },
  name: { fontFamily: font.heavy, fontSize: 30, letterSpacing: -0.8, color: color.white, textAlign: 'center', paddingHorizontal: 20 },
});
