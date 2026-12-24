import AsyncStorage from '@react-native-async-storage/async-storage';
import { FlexWidget, ImageWidget, requestWidgetUpdate, TextWidget, type WidgetInfo, type WidgetTaskHandlerProps } from 'react-native-android-widget';
import { ago, cached, type Kind, load } from './feed';

const KINDS: Record<string, Kind> = { News: 'news', Videos: 'videos' };

async function render(widget: WidgetInfo, step: number, fetchNew: boolean) {
  const kind = KINDS[widget.widgetName];
  const feed = (fetchNew ? await load(kind) : await cached(kind)) ?? (await load(kind));
  const key = `widget-${widget.widgetId}`;
  const index = (Number(await AsyncStorage.getItem(key)) || 0) + step;
  await AsyncStorage.setItem(key, String(index));
  const story = feed?.items[index % Math.min(feed.items.length || 1, 20)];
  const side = Math.max(60, Math.min(widget.height - 24, widget.width * 0.36));

  return (
    <FlexWidget
      clickAction={story ? 'OPEN_URI' : 'OPEN_APP'}
      clickActionData={story ? { uri: `whatstoday://open?kind=${kind}&id=${encodeURIComponent(story.id)}` } : undefined}
      style={{ height: 'match_parent', width: 'match_parent', flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 20, backgroundColor: '#FFFFFF' }}>
      {story?.image ? <ImageWidget image={story.image as `https:${string}`} imageWidth={side} imageHeight={side} radius={14} resizeMode="cover" /> : null}
      <FlexWidget style={{ flex: 1, height: 'match_parent', justifyContent: 'space-between', paddingLeft: 12 }}>
        <TextWidget
          text={story ? `${story.source} · ${story.duration ?? ago(story.publishedAt)}` : 'WhatsToday'}
          maxLines={1}
          truncate="END"
          style={{ fontSize: 12, fontWeight: '700', color: '#D92D45' }}
        />
        <TextWidget text={story?.title ?? 'Open the app to load stories'} maxLines={3} truncate="END" style={{ fontSize: 15, fontWeight: '700', color: '#111114' }} />
        <FlexWidget style={{ width: 'match_parent', flexDirection: 'row', justifyContent: 'flex-end' }}>
          <FlexWidget clickAction="NEXT" style={{ paddingHorizontal: 14, paddingVertical: 4, borderRadius: 12, backgroundColor: '#F2F2F7' }}>
            <TextWidget text="Next ›" style={{ fontSize: 13, fontWeight: '700', color: '#111114' }} />
          </FlexWidget>
        </FlexWidget>
      </FlexWidget>
    </FlexWidget>
  );
}

export async function widgetTask({ widgetInfo, widgetAction, clickAction, renderWidget }: WidgetTaskHandlerProps) {
  if (widgetAction === 'WIDGET_DELETED') return;
  const next = widgetAction === 'WIDGET_UPDATE' || clickAction === 'NEXT';
  renderWidget(await render(widgetInfo, next ? 1 : 0, widgetAction !== 'WIDGET_CLICK'));
}

// Redraws the widgets on the home screen with the stories already downloaded.
export const redrawWidgets = () =>
  Promise.all(Object.keys(KINDS).map((widgetName) => requestWidgetUpdate({ widgetName, renderWidget: (info) => render(info, 0, false) })));
