import Constants from 'expo-constants';
import * as WebBrowser from 'expo-web-browser';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Icon, ScreenHeader } from '../components/ui';
import { useFeed } from '../feed';
import { color, type } from '../theme';

export default function About() {
  const { feed } = useFeed();

  return (
    <View style={{ flex: 1 }}>
      <ScreenHeader title="About" />
      <ScrollView contentContainerStyle={styles.page}>
        <View style={{ gap: 8 }}>
          <Text style={type.headline}>● WhatsToday</Text>
          <Text style={type.body}>
            One full-screen tech story at a time. Swipe through short briefs from technology publishers, built for fast daily catch-ups.
          </Text>
        </View>

        {feed && (
          <View style={{ gap: 8 }}>
            <Text style={[type.mono, { color: color.emerald }]}>SOURCES</Text>
            {feed.sources.map((s) => (
              <Pressable key={s.name} accessibilityRole="link" onPress={() => WebBrowser.openBrowserAsync(s.url)} style={styles.row}>
                <Text style={type.title}>{s.name}</Text>
                <Icon name="open-in-new" size={20} color={color.pine} />
              </Pressable>
            ))}
          </View>
        )}

        <View style={styles.note}>
          <Icon name="auto-awesome" size={20} color={color.emerald} />
          <Text style={[type.small, { flex: 1, color: color.emerald }]}>Summaries marked AI may contain mistakes. Always check the original.</Text>
        </View>

        <View style={styles.version}>
          <Text style={type.small}>App version</Text>
          <Text style={type.mono}>v{Constants.expoConfig?.version}</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 20, paddingVertical: 24, gap: 24 },
  row: {
    minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16,
    borderRadius: 12, backgroundColor: color.alabaster, borderWidth: 1, borderColor: color.sage,
  },
  note: {
    flexDirection: 'row', gap: 12, padding: 16, borderRadius: 16,
    backgroundColor: color.skeletonAccent, borderWidth: 1, borderColor: color.sage,
  },
  version: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4 },
});
