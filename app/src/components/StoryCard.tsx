import * as Haptics from 'expo-haptics';
import * as WebBrowser from 'expo-web-browser';
import { Share, StyleSheet, Text, View } from 'react-native';
import { ago, type Story, tagFor } from '../feed';
import { useSaved } from '../saved';
import { color, type } from '../theme';
import { StoryImage } from './StoryImage';
import { Button, Icon, IconButton } from './ui';

export function StoryCard({ story, position }: { story: Story; position: string }) {
  const { saved, toggle } = useSaved();
  const isSaved = saved.some((s) => s.id === story.id);

  const save = () => {
    Haptics.selectionAsync().catch(() => {});
    toggle(story);
  };

  return (
    <View style={styles.card}>
      <View style={styles.image}>
        <StoryImage uri={story.image} source={story.source} />
        <View style={styles.position}>
          <Text style={[type.small, styles.positionText]}>{position}</Text>
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.tags}>
          <View style={styles.tag}>
            <Text style={[type.small, styles.tagText]}>{tagFor(story)}</Text>
          </View>
          {story.aiSummary && (
            <View style={styles.ai}>
              <Icon name="auto-awesome" size={13} color={color.white} />
              <Text style={[type.small, { color: color.white }]}>AI summary</Text>
            </View>
          )}
        </View>
        <Text accessibilityRole="header" numberOfLines={3} style={[type.headline, { color: color.white }]}>{story.title}</Text>
        <Text numberOfLines={4} style={[type.body, styles.summary]}>{story.summary}</Text>
        <Text numberOfLines={1} style={[type.small, { color: color.muted }]}>{story.source} · {ago(story.publishedAt)}</Text>
      </View>

      <View style={styles.actions}>
        <Button title="Read story" style={{ flex: 1 }} onPress={() => WebBrowser.openBrowserAsync(story.url)} />
        <IconButton
          soft
          icon={isSaved ? 'bookmark' : 'bookmark-border'}
          label={isSaved ? 'Remove from saved' : 'Save story'}
          active={isSaved}
          onPress={save}
        />
        <IconButton soft icon="share" label="Share story" onPress={() => Share.share({ message: `${story.title}\n${story.url}` })} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, borderRadius: 28, overflow: 'hidden', backgroundColor: color.card, borderWidth: 1, borderColor: color.soft },
  image: { flex: 1, minHeight: 200, overflow: 'hidden', marginBottom: -96 },
  position: { position: 'absolute', top: 14, right: 14, backgroundColor: color.shade, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4 },
  positionText: { color: color.white },
  content: {
    flexShrink: 1, paddingHorizontal: 20, paddingTop: 72, gap: 10, overflow: 'hidden',
    backgroundImage: 'linear-gradient(to bottom, rgba(21,21,23,0) 0px, rgba(21,21,23,0.85) 72px, #151517 120px)',
  },
  tags: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tag: { backgroundColor: color.soft, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 3 },
  tagText: { color: color.white, fontFamily: type.label.fontFamily },
  ai: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: color.soft, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  summary: { flexShrink: 1, overflow: 'hidden' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 16 },
});
