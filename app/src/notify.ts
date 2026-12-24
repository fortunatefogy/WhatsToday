import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import type { Feed, Story } from './feed';
import { nextAt, unalerted } from './next';

const ENABLED = 'notify';
const ALERTED = 'alerted';
const CHANNEL = 'news';
const HOURS = [9, 19];

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

export const notificationsOn = async () => (await AsyncStorage.getItem(ENABLED)) !== 'off';

export async function allowNotifications() {
  await Notifications.setNotificationChannelAsync(CHANNEL, { name: 'News and videos', importance: Notifications.AndroidImportance.DEFAULT });
  if (await notificationsOn()) await Notifications.requestPermissionsAsync();
}

export async function setNotifications(on: boolean) {
  await AsyncStorage.setItem(ENABLED, on ? 'on' : 'off');
  if (on) await allowNotifications();
  else await Notifications.cancelAllScheduledNotificationsAsync();
}

const content = (kind: 'news' | 'videos', title: string, story: Story) => ({
  title,
  body: story.title,
  data: { kind, id: story.id },
});

// Morning and evening picks are scheduled ahead, so they arrive even if the phone stops background work.
export async function syncNotifications(news: Feed | null, videos: Feed | null) {
  if (!(await notificationsOn()) || !(await Notifications.getPermissionsAsync()).granted) return;

  for (const [slot, hour] of HOURS.entries()) {
    const trigger = { type: Notifications.SchedulableTriggerInputTypes.DATE, date: nextAt(hour), channelId: CHANNEL } as const;
    const picks = [
      ['news', 'Today in tech', news?.items[slot]],
      ['videos', 'Worth watching', videos?.items[slot]],
    ] as const;
    for (const [kind, title, story] of picks) {
      if (story) await Notifications.scheduleNotificationAsync({ identifier: `${kind}-${hour}`, content: content(kind, title, story), trigger });
    }
  }

  if (!news) return;
  const releases = news.items.filter((s) => s.topics.includes('model-release'));
  const raw = await AsyncStorage.getItem(ALERTED);
  const alerted: string[] | null = raw ? JSON.parse(raw) : null;
  await AsyncStorage.setItem(ALERTED, JSON.stringify([...new Set([...releases.map((r) => r.id), ...(alerted ?? [])])].slice(0, 200)));
  for (const story of unalerted(releases, alerted).slice(0, 2)) {
    await Notifications.scheduleNotificationAsync({ content: content('news', 'New model release', story), trigger: { channelId: CHANNEL } });
  }
}
