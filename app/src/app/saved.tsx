import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { StoryImage } from '../components/StoryImage';
import { Button, Icon, Message, ScreenHeader } from '../components/ui';
import { ago } from '../feed';
import { useSaved } from '../saved';
import { color, type } from '../theme';

export default function SavedScreen() {
  const { saved, toggle } = useSaved();
  const count = `${saved.length} ${saved.length === 1 ? 'story' : 'stories'}`;

  return (
    <View style={{ flex: 1 }}>
      <ScreenHeader title="Saved" right={saved.length > 0 && <Text style={type.mono}>{count}</Text>} />
      {!saved.length ? (
        <Message
          art={<View style={styles.art}><Icon name="bookmark-border" size={64} color={color.emerald} /></View>}
          title="Nothing saved yet"
          body="Tap the bookmark on a story to keep it here."
          action={<Button title="Browse stories" onPress={() => router.back()} />}
        />
      ) : (
        <FlatList
          data={saved}
          keyExtractor={(s) => s.id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 16, gap: 12 }}
          renderItem={({ item }) => (
            <Pressable accessibilityRole="link" onPress={() => WebBrowser.openBrowserAsync(item.url)} style={styles.card}>
              <View style={styles.thumb}>
                <StoryImage uri={item.image} source={item.source} small />
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <Text numberOfLines={2} style={type.title}>{item.title}</Text>
                <Text numberOfLines={1} style={type.small}>{item.source} · {ago(item.publishedAt)}</Text>
              </View>
              <Pressable accessibilityRole="button" accessibilityLabel="Remove from saved" onPress={() => toggle(item)} style={styles.remove}>
                <Icon name="bookmark" size={24} color={color.emerald} />
              </Pressable>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  art: {
    width: 144, height: 144, borderRadius: 72, alignItems: 'center', justifyContent: 'center',
    backgroundColor: color.alabaster, borderWidth: 1, borderColor: color.sage,
  },
  card: {
    flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 16,
    backgroundColor: color.alabaster, borderWidth: 1, borderColor: color.sage,
  },
  thumb: { width: 72, height: 72, borderRadius: 12, overflow: 'hidden' },
  remove: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
});
