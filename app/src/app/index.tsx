import { useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StoryCard } from '../components/StoryCard';
import { Brand, Button, Icon, Message, Skeleton } from '../components/ui';
import { ago, TOPICS, useFeed } from '../feed';
import { color, type } from '../theme';

export default function Feed() {
  const { feed, loading, offline, refresh } = useFeed();
  const [topic, setTopic] = useState('all');
  const [height, setHeight] = useState(0);
  const stories = useMemo(
    () => feed?.items.filter((s) => topic === 'all' || s.topics.includes(topic)) ?? [],
    [feed, topic],
  );
  const currentId = useRef<string | null>(null);
  const list = useRef<FlatList>(null);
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
          <Icon name="wifi-off" size={16} color={color.emerald} />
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
                <Text style={[type.label, { color: topic === t.id ? color.white : color.pine }]}>{t.label}</Text>
              </Pressable>
            ))}
          </ScrollView>
        )}
      </View>

      <View style={{ flex: 1 }} onLayout={(e) => setHeight(e.nativeEvent.layout.height)}>
        {!feed ? (
          loading ? <Skeleton /> : (
            <Message
              art={<View style={styles.circle}><Icon name="cloud-off" size={40} color={color.emerald} /></View>}
              title="Couldn't load news"
              body="Check your connection and refresh the feed to fetch the latest stories."
              action={<Button title="Try again" icon="refresh" onPress={refresh} />}
            />
          )
        ) : !stories.length ? (
          <Message
            art={<View style={styles.circle}><Icon name="inbox" size={40} color={color.emerald} /></View>}
            title="No stories here yet"
            body="Nothing new in this topic right now."
            action={<Button title="Show all" onPress={() => selectTopic('all')} />}
          />
        ) : height > 0 && (
          <FlatList
            ref={list}
            key={`${topic}-${height}-${feed.generatedAt}`}
            initialScrollIndex={Math.max(0, stories.findIndex((s) => s.id === currentId.current))}
            onMomentumScrollEnd={(e) => {
              currentId.current = stories[Math.round(e.nativeEvent.contentOffset.y / height)]?.id ?? null;
            }}
            data={stories}
            keyExtractor={(s) => s.id}
            renderItem={({ item, index }) => (
              <StoryCard story={item} height={height} position={`${index + 1} / ${stories.length}`} />
            )}
            getItemLayout={(_, index) => ({ length: height, offset: height * index, index })}
            pagingEnabled
            snapToInterval={height}
            disableIntervalMomentum
            decelerationRate="fast"
            showsVerticalScrollIndicator={false}
            initialNumToRender={2}
            windowSize={5}
            refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} colors={[color.emerald]} />}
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
  banner: {
    flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20, paddingVertical: 8,
    backgroundColor: color.alabaster, borderBottomWidth: 1, borderColor: color.sage,
  },
  bannerText: { flex: 1, color: color.emerald },
  header: { paddingTop: 8, paddingBottom: 12, gap: 8, borderBottomWidth: 1, borderColor: color.sage },
  note: {
    position: 'absolute', top: 12, alignSelf: 'center', paddingHorizontal: 16, paddingVertical: 8,
    borderRadius: 999, backgroundColor: color.emerald,
  },
  chips: { gap: 8, paddingHorizontal: 20 },
  chip: {
    paddingHorizontal: 16, paddingVertical: 6, borderRadius: 999,
    backgroundColor: color.alabaster, borderWidth: 1, borderColor: color.sage,
  },
  chipOn: { backgroundColor: color.emerald, borderColor: color.emerald },
  circle: {
    width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center',
    backgroundColor: color.alabaster, borderWidth: 1, borderColor: color.sage,
  },
});
