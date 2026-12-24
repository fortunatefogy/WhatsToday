import { type RefObject, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StoryCard } from '../components/StoryCard';
import { Brand, Button, Icon, Message, Skeleton } from '../components/ui';
import { ago, type Story, TOPICS, useFeed, VIDEO_TOPICS } from '../feed';
import { color, type } from '../theme';

function Pager({ list, stories, height, start, onSettle, refreshing, onRefresh }: {
  list: RefObject<FlatList<Story> | null>;
  stories: Story[];
  height: number;
  start: number;
  onSettle: (id: string | null) => void;
  refreshing: boolean;
  onRefresh: () => void;
}) {
  return (
    <FlatList
      ref={list}
      data={stories}
      keyExtractor={(s: Story) => s.id}
      renderItem={({ item }) => (
        <View style={[styles.page, { height }]}>
          <StoryCard story={item} />
        </View>
      )}
      initialScrollIndex={start}
      onMomentumScrollEnd={(e) => onSettle(stories[Math.round(e.nativeEvent.contentOffset.y / height)]?.id ?? null)}
      getItemLayout={(_, index) => ({ length: height, offset: height * index, index })}
      pagingEnabled
      snapToInterval={height}
      disableIntervalMomentum
      decelerationRate="fast"
      showsVerticalScrollIndicator={false}
      initialNumToRender={3}
      windowSize={5}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[color.accent]} />}
    />
  );
}

export default function Feed() {
  const news = useFeed('news');
  const videos = useFeed('videos');
  const [mode, setMode] = useState<'news' | 'videos'>('news');
  const { feed, loading, offline, refresh, fresh, showNew } = mode === 'news' ? news : videos;
  const [topic, setTopic] = useState('all');
  const [height, setHeight] = useState(0);
  const stories = useMemo(
    () => feed?.items.filter((s) => topic === 'all' || s.topics.includes(topic)) ?? [],
    [feed, topic],
  );
  const currentId = useRef<string | null>(null);
  const list = useRef<FlatList<Story>>(null);
  const [note, setNote] = useState('');
  const noteTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const reload = async () => {
    currentId.current = null;
    list.current?.scrollToOffset({ offset: 0, animated: false });
    const added = await refresh();
    if (added === null) return;
    setNote(added ? `${added} new ${mode === 'videos' ? (added === 1 ? 'video' : 'videos') : added === 1 ? 'story' : 'stories'}` : "You're up to date");
    clearTimeout(noteTimer.current);
    noteTimer.current = setTimeout(() => setNote(''), 2500);
  };
  // Tapping the selected topic again refreshes from any story.
  const selectTopic = (id: string) => {
    if (id === topic) return reload();
    currentId.current = null;
    setTopic(id);
  };

  const selectMode = (next: 'news' | 'videos') => {
    if (next === mode) return;
    currentId.current = null;
    setTopic('all');
    setNote('');
    setMode(next);
  };

  return (
    <View style={{ flex: 1 }}>
      {offline && feed && (
        <View accessibilityLiveRegion="polite" style={styles.banner}>
          <Icon name="wifi-off" size={16} color={color.white} />
          <Text style={[type.small, styles.bannerText]}>You're offline. Showing stories from {ago(feed.generatedAt, true)}.</Text>
        </View>
      )}

      <View style={styles.header}>
        <Brand />
        <View style={styles.modes}>
          {(['news', 'videos'] as const).map((m) => (
            <Pressable
              key={m}
              accessibilityRole="tab"
              accessibilityState={{ selected: mode === m }}
              onPress={() => selectMode(m)}
              style={[styles.mode, mode === m && styles.modeOn]}>
              <Text style={type.label}>{m === 'news' ? 'News' : 'Videos'}</Text>
            </Pressable>
          ))}
        </View>
        {(feed || loading) && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
            {(mode === 'news' ? TOPICS : VIDEO_TOPICS).map((t) => (
              <Pressable
                key={t.id}
                accessibilityRole="button"
                accessibilityState={{ selected: topic === t.id }}
                hitSlop={8}
                onPress={() => selectTopic(t.id)}
                style={[styles.chip, topic === t.id && styles.chipOn]}>
                <Text style={[type.label, { color: topic === t.id ? color.white : color.ink }]}>{t.label}</Text>
              </Pressable>
            ))}
          </ScrollView>
        )}
      </View>

      <View style={{ flex: 1 }} onLayout={(e) => setHeight(e.nativeEvent.layout.height)}>
        {!feed ? (
          loading ? <Skeleton /> : (
            <Message
              art={<View style={styles.circle}><Icon name="cloud-off" size={40} color={color.ink} /></View>}
              title={`Couldn't load ${mode}`}
              body="Check your connection and refresh the feed to fetch the latest."
              action={<Button title="Try again" icon="refresh" onPress={refresh} />}
            />
          )
        ) : !stories.length ? (
          <Message
            art={<View style={styles.circle}><Icon name="inbox" size={40} color={color.ink} /></View>}
            title="No stories here yet"
            body="Nothing new in this topic right now."
            action={<Button title="Show all" onPress={() => selectTopic('all')} />}
          />
        ) : height > 0 && (
          <Pager
            key={`${mode}-${topic}-${height}-${feed.generatedAt}`}
            list={list}
            stories={stories}
            height={height}
            start={Math.max(0, stories.findIndex((s) => s.id === currentId.current))}
            onSettle={(id) => (currentId.current = id)}
            refreshing={loading}
            onRefresh={reload}
          />
        )}
        {!note && fresh > 0 && (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              currentId.current = null;
              showNew();
            }}
            style={styles.note}>
            <Text style={[type.label, { color: color.white }]}>↑ {fresh} new {mode === 'videos' ? (fresh === 1 ? 'video' : 'videos') : fresh === 1 ? 'story' : 'stories'}</Text>
          </Pressable>
        )}
        {!!note && (
          <View accessibilityLiveRegion="polite" pointerEvents="none" style={styles.note}>
            <Text style={[type.label, { color: color.white }]}>{note}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 14, paddingTop: 2, paddingBottom: 12 },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20, paddingVertical: 8, backgroundColor: color.ink },
  bannerText: { flex: 1, color: color.white },
  header: { paddingTop: 8, paddingBottom: 10, gap: 8 },
  note: { position: 'absolute', top: 12, alignSelf: 'center', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 999, backgroundColor: color.ink, zIndex: 20000, elevation: 8 },
  modes: { flexDirection: 'row', marginHorizontal: 20, padding: 4, borderRadius: 14, backgroundColor: color.soft },
  mode: { flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: 10 },
  modeOn: { backgroundColor: color.surface },
  chips: { gap: 8, paddingHorizontal: 20 },
  chip: { paddingHorizontal: 16, paddingVertical: 7, borderRadius: 999, backgroundColor: color.surface },
  chipOn: { backgroundColor: color.accent },
  circle: { width: 96, height: 96, borderRadius: 32, alignItems: 'center', justifyContent: 'center', backgroundColor: color.surface },
});
