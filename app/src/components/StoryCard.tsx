import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Linking, Share, StyleSheet, Text, View } from 'react-native';
import { ago, type Story } from '../feed';
import { useSaved } from '../saved';
import { color, type } from '../theme';
import { StoryImage } from './StoryImage';
import { Button, Icon, IconButton } from './ui';

// Held here because route parameters are URL-decoded, which can corrupt a story's text.
export let opened: Story | null = null;

// Videos open in the YouTube app; articles open on the reader screen.
export function openStory(story: Story) {
  if (story.duration) return Linking.openURL(story.url);
  opened = story;
  router.push('/reader');
}

export function StoryCard({ story }: { story: Story }) {
  const { saved, toggle } = useSaved();
  const isSaved = saved.some((s) => s.id === story.id);

  const video = !!story.duration;
  const save = () => {
    Haptics.selectionAsync().catch(() => {});
    toggle(story);
  };

  return (
    <View style={styles.card}>
      <View style={video ? styles.video : styles.image}>
        <StoryImage uri={story.image} source={story.source} />
      </View>

      <View style={[styles.content, video && { flex: 1 }]}>
        <Text numberOfLines={1} style={[type.small, styles.source]}>
          {story.source} · {ago(story.publishedAt)}{story.aiSummary ? ' · AI summary' : ''}{video ? ` · ${story.duration} · YouTube` : ''}
        </Text>
        <Text accessibilityRole="header" numberOfLines={3} style={type.headline}>{story.title}</Text>
        <Text numberOfLines={video ? 8 : 5} style={[type.body, styles.summary]}>{story.summary}</Text>
      </View>

      <View style={styles.actions}>
        <Button
          title={video ? 'Watch on YouTube' : 'Read story'}
          style={{ flex: 1 }}
          onPress={() => openStory(story)}
        />
        <IconButton
          icon={isSaved ? 'bookmark' : 'bookmark-border'}
          label={isSaved ? 'Remove from saved' : 'Save story'}
          active={isSaved}
          onPress={save}
        />
        <IconButton icon="share" label="Share story" onPress={() => Share.share({ message: `${story.title}\n${story.url}` })} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, borderRadius: 18, overflow: 'hidden', backgroundColor: color.surface },
  image: { flex: 1, minHeight: 160, overflow: 'hidden' },
  video: { aspectRatio: 16 / 9, overflow: 'hidden' },
  content: { flexShrink: 1, paddingHorizontal: 18, paddingTop: 14, gap: 8, overflow: 'hidden' },
  source: { color: color.accent, fontFamily: type.label.fontFamily },
  summary: { flexShrink: 1, overflow: 'hidden' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 14 },
});
