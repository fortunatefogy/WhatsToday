import * as BackgroundTask from 'expo-background-task';
import * as TaskManager from 'expo-task-manager';
import { registerWidgetTaskHandler } from 'react-native-android-widget';
import { load } from './feed';
import { allowNotifications, syncNotifications } from './notify';
import { redrawWidgets, widgetTask } from './widgets';

const TASK = 'refresh';

async function update() {
  const [news, videos] = await Promise.all([load('news'), load('videos')]);
  await Promise.all([syncNotifications(news, videos), redrawWidgets()]);
}

// Both must be defined when the bundle loads, because Android can start it without opening the app.
TaskManager.defineTask(TASK, async () => {
  try {
    await update();
    return BackgroundTask.BackgroundTaskResult.Success;
  } catch {
    return BackgroundTask.BackgroundTaskResult.Failed;
  }
});
registerWidgetTaskHandler(widgetTask);

export async function startBackground() {
  await allowNotifications();
  await BackgroundTask.registerTaskAsync(TASK, { minimumInterval: 30 });
  await update();
}
