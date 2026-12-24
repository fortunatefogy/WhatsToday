import Constants from 'expo-constants';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Icon, ScreenHeader } from '../components/ui';
import { useFeed } from '../feed';
import { notificationsOn, setNotifications } from '../notify';
import { color, type } from '../theme';

export default function About() {
  const { feed } = useFeed();
  const [notify, setNotify] = useState(true);

  useEffect(() => {
    notificationsOn().then(setNotify);
  }, []);

  const toggle = (on: boolean) => {
    setNotify(on);
    setNotifications(on).catch(() => setNotify(!on));
  };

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

        <View style={styles.row}>
          <Text style={type.title}>Notifications</Text>
          <Switch accessibilityLabel="Notifications" value={notify} onValueChange={toggle} trackColor={{ true: color.accent }} />
        </View>

        {feed && (
          <View style={{ gap: 8 }}>
            <Text style={type.label}>Sources</Text>
            {feed.sources.map((s) => (
              <Pressable key={s.name} accessibilityRole="link" onPress={() => WebBrowser.openBrowserAsync(s.url)} style={styles.row}>
                <Text style={type.title}>{s.name}</Text>
                <Icon name="open-in-new" size={20} color={color.muted} />
              </Pressable>
            ))}
          </View>
        )}

        <View style={styles.note}>
          <Icon name="auto-awesome" size={20} color={color.ink} />
          <Text style={[type.small, { flex: 1, color: color.ink }]}>Summaries marked AI may contain mistakes. Always check the original.</Text>
        </View>

        <View style={styles.version}>
          <Text style={type.small}>App version</Text>
          <Text style={type.small}>v{Constants.expoConfig?.version}</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 20, paddingVertical: 24, gap: 24 },
  row: {
    minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16,
    borderRadius: 16, backgroundColor: color.surface,
  },
  note: {
    flexDirection: 'row', gap: 12, padding: 16, borderRadius: 22, backgroundColor: color.surface,
  },
  version: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4 },
});
