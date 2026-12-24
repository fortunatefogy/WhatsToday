import { router } from 'expo-router';
import * as ScreenOrientation from 'expo-screen-orientation';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, Linking, Pressable, ScrollView, Share, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { opened } from '../components/StoryCard';
import { Button, Icon, IconButton, Message, ScreenHeader } from '../components/ui';
import { useSaved } from '../saved';
import { color, type } from '../theme';

// YouTube's player refuses to play without a referrer that identifies the app.
const APP_ORIGIN = 'https://com.whatstoday.app';

const player = (id: string) => ({
  baseUrl: APP_ORIGIN,
  html: `<meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0;background:#000">
<iframe src="https://www.youtube.com/embed/${encodeURIComponent(id)}?autoplay=1&playsinline=1&rel=0" style="border:0;width:100vw;height:100vh"
allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
<script>document.addEventListener('fullscreenchange', () => ReactNativeWebView.postMessage(document.fullscreenElement ? 'full' : ''))</script>`,
});

const rotate = (landscape: boolean) =>
  ScreenOrientation.lockAsync(
    landscape ? ScreenOrientation.OrientationLock.LANDSCAPE : ScreenOrientation.OrientationLock.PORTRAIT_UP,
  ).catch(() => {});

export default function Reader() {
  const [story] = useState(opened);
  const { saved, toggle } = useSaved();
  const web = useRef<WebView<{}>>(null);
  const canGoBack = useRef(false);
  const fullscreen = useRef(false);
  const [failed, setFailed] = useState(false);
  const [url, setUrl] = useState(story?.url ?? '');

  // The phone's back button steps through pages before leaving the reader.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (fullscreen.current) web.current?.injectJavaScript('document.exitFullscreen(); true;');
      else if (canGoBack.current) web.current?.goBack();
      else router.back();
      return true;
    });
    return () => {
      sub.remove();
      rotate(false);
    };
  }, []);

  if (!story) return <ScreenHeader title="Story" />;
  const isSaved = saved.some((s) => s.id === story.id);

  return (
    <View style={{ flex: 1 }}>
      <ScreenHeader
        title={story.source}
        right={
          <View style={{ flexDirection: 'row' }}>
            <IconButton icon={isSaved ? 'bookmark' : 'bookmark-border'} label={isSaved ? 'Remove from saved' : 'Save story'} active={isSaved} onPress={() => toggle(story)} />
            <IconButton icon="share" label="Share story" onPress={() => Share.share({ message: `${story.title}\n${url}` })} />
            <IconButton icon="open-in-browser" label="Open in browser" onPress={() => WebBrowser.openBrowserAsync(url)} />
          </View>
        }
      />
      {story.also ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 16, paddingBottom: 10 }}>
          {[{ source: story.source, url: story.url }, ...story.also].map((s) => (
            <Pressable
              key={s.url}
              accessibilityRole="button"
              accessibilityState={{ selected: s.url === url }}
              onPress={() => {
                setFailed(false);
                setUrl(s.url);
              }}
              style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 18, backgroundColor: s.url === url ? color.ink : color.soft }}>
              <Text style={[type.small, { color: s.url === url ? color.white : color.ink }]}>{s.source}</Text>
            </Pressable>
          ))}
        </ScrollView>
      ) : null}
      {story.duration ? (
        <>
          <View style={{ aspectRatio: 16 / 9, backgroundColor: '#000' }}>
            <WebView<{}>
              ref={web}
              source={player(story.id)}
              onMessage={(event) => {
                fullscreen.current = event.nativeEvent.data === 'full';
                rotate(fullscreen.current);
              }}
              allowsFullscreenVideo
              mediaPlaybackRequiresUserAction={false}
              onShouldStartLoadWithRequest={(request) => /^(https:|about:)/.test(request.url)}
              originWhitelist={['https://*', 'about:*']}
            />
          </View>
          <ScrollView contentContainerStyle={{ padding: 20, gap: 12 }}>
            <Text accessibilityRole="header" style={type.headline}>{story.title}</Text>
            <Text style={type.body}>{story.summary}</Text>
            <Button title="Open in YouTube" icon="open-in-new" onPress={() => Linking.openURL(story.url)} />
          </ScrollView>
        </>
      ) : failed ? (
        <Message
          art={<Icon name="cloud-off" size={40} color={color.ink} />}
          title="Couldn't open the page"
          body="Try it in the browser instead."
          action={<Button title="Open in browser" onPress={() => WebBrowser.openBrowserAsync(url)} />}
        />
      ) : (
        <WebView<{}>
          key={url}
          ref={web}
          source={{ uri: url }}
          originWhitelist={['https://*', 'about:*']}
          onShouldStartLoadWithRequest={(request) => /^(https:|about:)/.test(request.url)}
          onNavigationStateChange={(state) => (canGoBack.current = state.canGoBack)}
          onError={() => setFailed(true)}
          startInLoadingState
          renderLoading={() => <ActivityIndicator size="large" color={color.accent} style={{ position: 'absolute', top: 40, alignSelf: 'center' }} />}
        />
      )}
    </View>
  );
}
