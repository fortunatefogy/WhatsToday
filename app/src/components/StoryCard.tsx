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
        <Text numberOfLines={6} style={[type.body, styles.summary]}>{story.summary}</Text>
        <Text numberOfLines={1} style={[type.small, { color: color.cardText }]}>{story.source} · {ago(story.publishedAt)}</Text>
      </View>

      <View style={styles.actions}>
        <Button title="Read story" accent style={{ flex: 1 }} onPress={() => WebBrowser.openBrowserAsync(story.url)} />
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
  card: {
    flex: 1, borderRadius: 32, overflow: 'hidden', backgroundColor: color.card,
    borderWidth: 1, borderColor: color.cardSoft,
    boxShadow: '0px 12px 24px rgba(22,19,31,0.24), 0px 2px 6px rgba(22,19,31,0.14)',
  },
  image: { flex: 1, minHeight: 130, overflow: 'hidden', margin: 10, marginBottom: 0, borderRadius: 22 },
  position: { position: 'absolute', top: 10, right: 10, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4 },
  positionText: { color: color.white },
  content: { flexShrink: 1, paddingHorizontal: 20, paddingTop: 14, gap: 10, overflow: 'hidden' },
  tags: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tag: { backgroundColor: color.tag, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 3 },
  tagText: { color: color.tagInk, fontFamily: type.label.fontFamily },
  ai: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: color.cardSoft, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  summary: { color: color.cardText, flexShrink: 1, overflow: 'hidden' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 16 },
});
