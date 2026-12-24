import { LinearGradient } from 'expo-linear-gradient';
import * as WebBrowser from 'expo-web-browser';
import { Share, StyleSheet, Text, View } from 'react-native';
import { ago, type Story, tagFor } from '../feed';
import { useSaved } from '../saved';
import { color, type } from '../theme';
import { StoryImage } from './StoryImage';
import { Button, Icon, IconButton } from './ui';

export function StoryCard({ story, height, position }: { story: Story; height: number; position: string }) {
  const { saved, toggle } = useSaved();
  const isSaved = saved.some((s) => s.id === story.id);

  return (
    <View style={{ height }}>
      <View style={styles.image}>
        <StoryImage uri={story.image} source={story.source} />
        <LinearGradient colors={['rgba(255,255,255,0)', color.white]} style={styles.fade} />
      </View>

      <View style={styles.content}>
        <View style={styles.row}>
          <View style={styles.tag}>
            <Text style={[type.mono, styles.tagText]}>{tagFor(story)}</Text>
          </View>
          <View style={styles.position}>
            <Icon name="swipe-vertical" size={14} color={color.pine} />
            <Text style={type.mono}>{position}</Text>
          </View>
        </View>

        <Text accessibilityRole="header" numberOfLines={2} style={type.headline}>{story.title}</Text>
        <Text numberOfLines={9} style={[type.body, styles.summary]}>{story.summary}</Text>

        <View style={styles.meta}>
          <Text numberOfLines={1} style={[type.label, { flexShrink: 1 }]}>{story.source}</Text>
          <Text style={type.mono}>· {ago(story.publishedAt)}</Text>
          {story.aiSummary && (
            <View style={styles.ai}>
              <Icon name="auto-awesome" size={13} color={color.emerald} />
              <Text style={[type.mono, { color: color.emerald }]}>AI summary</Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.actions}>
        <Button title="Read full story" style={{ flex: 1 }} onPress={() => WebBrowser.openBrowserAsync(story.url)} />
        <IconButton
          icon={isSaved ? 'bookmark' : 'bookmark-border'}
          label={isSaved ? 'Remove from saved' : 'Save story'}
          active={isSaved}
          onPress={() => toggle(story)}
        />
        <IconButton icon="share" label="Share story" onPress={() => Share.share({ message: `${story.title}\n${story.url}` })} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  image: { flex: 1, minHeight: 100, overflow: 'hidden' },
  fade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 100 },
  content: { flexShrink: 1, paddingHorizontal: 20, gap: 12, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tag: { backgroundColor: color.sage, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 },
  tagText: { color: color.emerald, textTransform: 'uppercase' },
  position: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  summary: { flexShrink: 1, overflow: 'hidden' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ai: {
    marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 2,
    borderRadius: 6, borderWidth: 1, borderColor: color.sage, backgroundColor: color.alabaster,
  },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 16 },
});
