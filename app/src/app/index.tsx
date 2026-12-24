import { type RefObject, useMemo, useRef, useState } from 'react';
import { Animated, FlatList, type StyleProp, type ViewProps, type ViewStyle, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StoryCard } from '../components/StoryCard';
import { Brand, Button, Icon, Message, Skeleton } from '../components/ui';
import { ago, type Story, TOPICS, useFeed } from '../feed';
import { color, type } from '../theme';

const PEEK = 12;

// Draws earlier cards above later ones, so the next story waits behind the current one.
function Cell({ index, style, ...props }: ViewProps & { index: number; style?: StyleProp<ViewStyle> }) {
  return <View {...props} style={[style, { zIndex: 10000 - index }]} />;
}

function Stack({ list, stories, height, start, onSettle, refreshing, onRefresh }: {
  list: RefObject<FlatList<Story> | null>;
  stories: Story[];
  height: number;
  start: number;
  onSettle: (id: string | null) => void;
  refreshing: boolean;
  onRefresh: () => void;
}) {
  const [scrollY] = useState(() => new Animated.Value(start * height));

  // A card one or two places down is pulled up behind the current one, a little smaller.
  const depth = (index: number) => {
    const inputRange = [(index - 2) * height, (index - 1) * height, index * height];
    const lift = (n: number) => -n * height + n * PEEK + n * 0.03 * height;
    return {
      transform: [
        { translateY: scrollY.interpolate({ inputRange, outputRange: [lift(2), lift(1), 0], extrapolate: 'clamp' }) },
        { scale: scrollY.interpolate({ inputRange, outputRange: [0.88, 0.94, 1], extrapolate: 'clamp' }) },
      ],
    };
  };

  const dim = (index: number) =>
    scrollY.interpolate({
      inputRange: [(index - 2) * height, (index - 1) * height, index * height],
      outputRange: [0.2, 0.1, 0],
      extrapolate: 'clamp',
    });

  return (
    <Animated.FlatList
      ref={list}
      data={stories}
      keyExtractor={(s: Story) => s.id}
      renderItem={({ item, index }: { item: Story; index: number }) => (
        <Animated.View style={[styles.page, { height }, depth(index)]}>
          <View style={{ flex: 1 }}>
            <StoryCard story={item} position={`${index + 1} / ${stories.length}`} />
            <Animated.View pointerEvents="none" style={[styles.dim, { opacity: dim(index) }]} />
          </View>
        </Animated.View>
      )}
      CellRendererComponent={Cell}
      initialScrollIndex={start}
      onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
      scrollEventThrottle={16}
      onMomentumScrollEnd={(e) => onSettle(stories[Math.round(e.nativeEvent.contentOffset.y / height)]?.id ?? null)}
      getItemLayout={(_, index) => ({ length: height, offset: height * index, index })}
      pagingEnabled
      snapToInterval={height}
      disableIntervalMomentum
      decelerationRate="fast"
      showsVerticalScrollIndicator={false}
      initialNumToRender={3}
      windowSize={5}
      removeClippedSubviews={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[color.ink]} />}
    />
  );
}

export default function Feed() {
  const { feed, loading, offline, refresh } = useFeed();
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
    setNote(added ? `${added} new ${added === 1 ? 'story' : 'stories'}` : "You're up to date");
    clearTimeout(noteTimer.current);
    noteTimer.current = setTimeout(() => setNote(''), 2500);
  };
  // Tapping the selected topic again refreshes from any story.
  const selectTopic = (id: string) => {
    if (id === topic) return reload();
    currentId.current = null;
    setTopic(id);
  };

  return (
    <View style={{ flex: 1 }}>
      {offline && feed && (
        <View accessibilityLiveRegion="polite" style={styles.banner}>
          <Icon name="wifi-off" size={16} color={color.ink} />
          <Text style={[type.small, styles.bannerText]}>You're offline. Showing stories from {ago(feed.generatedAt, true)}.</Text>
        </View>
      )}

      <View style={styles.header}>
        <Brand />
        {(feed || loading) && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
            {TOPICS.map((t) => (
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
              title="Couldn't load news"
              body="Check your connection and refresh the feed to fetch the latest stories."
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
          <Stack
            key={`${topic}-${height}-${feed.generatedAt}`}
            list={list}
            stories={stories}
            height={height}
            start={Math.max(0, stories.findIndex((s) => s.id === currentId.current))}
            onSettle={(id) => (currentId.current = id)}
            refreshing={loading}
            onRefresh={reload}
          />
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
  page: { paddingHorizontal: 14, paddingTop: 2, paddingBottom: 40 },
  dim: { ...StyleSheet.absoluteFill, borderRadius: 32, backgroundColor: color.ink },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20, paddingVertical: 8, backgroundColor: color.tag },
  bannerText: { flex: 1, color: color.tagInk },
  header: { paddingTop: 8, paddingBottom: 10, gap: 8 },
  note: { position: 'absolute', top: 12, alignSelf: 'center', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 999, backgroundColor: color.ink, zIndex: 20000, elevation: 8 },
  chips: { gap: 8, paddingHorizontal: 20 },
  chip: { paddingHorizontal: 16, paddingVertical: 7, borderRadius: 999, backgroundColor: color.surface },
  chipOn: { backgroundColor: color.ink },
  circle: { width: 96, height: 96, borderRadius: 32, alignItems: 'center', justifyContent: 'center', backgroundColor: color.surface },
});
