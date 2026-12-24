import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { openStory } from '../components/StoryCard';
import { cached } from '../feed';
import { useSaved } from '../saved';

// Where widgets and notifications land: whatstoday://open?kind=news&id=...
export default function Open() {
  const { kind, id } = useLocalSearchParams<{ kind: string; id: string }>();
  const { saved } = useSaved();

  useEffect(() => {
    cached(kind === 'videos' ? 'videos' : 'news').then((feed) => {
      const story = feed?.items.find((s) => s.id === id) ?? saved.find((s) => s.id === id);
      router.replace('/');
      if (story) openStory(story);
    });
  }, [kind, id]);

  return null;
}
