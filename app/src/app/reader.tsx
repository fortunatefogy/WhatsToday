import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, Share, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { opened } from '../components/StoryCard';
import { Button, Icon, IconButton, Message, ScreenHeader } from '../components/ui';
import { useSaved } from '../saved';
import { color } from '../theme';

export default function Reader() {
  const [story] = useState(opened);
  const { saved, toggle } = useSaved();
  const web = useRef<WebView<{}>>(null);
  const canGoBack = useRef(false);
  const [failed, setFailed] = useState(false);

  // The phone's back button steps through pages before leaving the reader.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (canGoBack.current) web.current?.goBack();
      else router.back();
      return true;
    });
    return () => sub.remove();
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
            <IconButton icon="share" label="Share story" onPress={() => Share.share({ message: `${story.title}\n${story.url}` })} />
            <IconButton icon="open-in-browser" label="Open in browser" onPress={() => WebBrowser.openBrowserAsync(story.url)} />
          </View>
        }
      />
      {failed ? (
        <Message
          art={<Icon name="cloud-off" size={40} color={color.ink} />}
          title="Couldn't open the page"
          body="Try it in the browser instead."
          action={<Button title="Open in browser" onPress={() => WebBrowser.openBrowserAsync(story.url)} />}
        />
      ) : (
        <WebView<{}>
          ref={web}
          source={{ uri: story.url }}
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
