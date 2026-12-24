import AsyncStorage from '@react-native-async-storage/async-storage';
import { FlexWidget, ImageWidget, OverlapWidget, requestWidgetUpdate, TextWidget, type WidgetInfo, type WidgetTaskHandlerProps } from 'react-native-android-widget';
import { ago, cached, type Kind, load } from './feed';

const KINDS: Record<string, Kind> = { News: 'news', Videos: 'videos' };

async function render(widget: WidgetInfo, step: number, fetchNew: boolean) {
  const kind = KINDS[widget.widgetName];
  const feed = (fetchNew ? await load(kind) : await cached(kind)) ?? (await load(kind));
  const key = `widget-${widget.widgetId}`;
  const index = (Number(await AsyncStorage.getItem(key)) || 0) + step;
  await AsyncStorage.setItem(key, String(index));
  const story = feed?.items[index % Math.min(feed.items.length || 1, 20)];
  const video = kind === 'videos';
  const { width, height } = widget;
  const short = height < 150;

  return (
    <OverlapWidget
      clickAction={story ? 'OPEN_URI' : 'OPEN_APP'}
      clickActionData={story ? { uri: `whatstoday://open?kind=${kind}&id=${encodeURIComponent(story.id)}` } : undefined}
      style={{ height: 'match_parent', width: 'match_parent', borderRadius: 26, overflow: 'hidden', backgroundColor: '#17171C' }}>
      {story?.image ? (
        <ImageWidget image={story.image as `https:${string}`} imageWidth={width} imageHeight={height} radius={26} resizeMode="cover" />
      ) : null}
      {/* Keeps white text readable over any picture. */}
      <FlexWidget
        style={{ height: 'match_parent', width: 'match_parent', borderRadius: 26, backgroundGradient: { from: 'rgba(0, 0, 0, 0.1)', to: 'rgba(0, 0, 0, 0.94)', orientation: 'TOP_BOTTOM' } }}
      />
      <FlexWidget style={{ height: 'match_parent', width: 'match_parent', justifyContent: 'space-between', padding: 14 }}>
        <FlexWidget style={{ width: 'match_parent', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <FlexWidget style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, backgroundColor: '#D92D45' }}>
            <TextWidget
              text={video ? `▶  ${story?.duration ?? 'VIDEO'}` : '✦  NEWS'}
              style={{ fontSize: 11, fontWeight: '700', color: '#FFFFFF', letterSpacing: 0.05 }}
            />
          </FlexWidget>
          <FlexWidget clickAction="NEXT" style={{ width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0, 0, 0, 0.55)' }}>
            <TextWidget text="›" style={{ fontSize: 22, color: '#FFFFFF' }} />
          </FlexWidget>
        </FlexWidget>
        <FlexWidget style={{ width: 'match_parent' }}>
          <TextWidget
            text={story?.title ?? 'Open WhatsToday to load stories'}
            maxLines={short ? 2 : 3}
            truncate="END"
            style={{ fontSize: 16, fontWeight: '700', color: '#FFFFFF' }}
          />
          <TextWidget
            text={story ? `${story.source} · ${ago(story.publishedAt)}` : 'WhatsToday'}
            maxLines={1}
            truncate="END"
            style={{ fontSize: 11, color: '#C9C9D1', marginTop: 4 }}
          />
        </FlexWidget>
      </FlexWidget>
    </OverlapWidget>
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
