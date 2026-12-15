import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { stringsFor, type Lang } from '@/lib/i18n';
import { morningReminderText, type MorningReminder } from '../domain';

const MORNING_ID = 'morning-reminder';
const CHANNEL_ID = 'daily-reminders';

/** Notifications that arrive while the app is open still show as a banner. */
export function setUpNotificationDisplay() {
  if (Platform.OS === 'web') return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

/** Whether this device can schedule notifications at all (not the web preview). */
export const canNotify = Platform.OS !== 'web';

/** Asks once; returns true if notifications are allowed. */
export async function askNotificationPermission(lang: Lang = 'en'): Promise<boolean> {
  if (!canNotify) return false;
  if (Platform.OS === 'android') {
    // Android needs a channel before asking (Android 13+).
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: stringsFor(lang).reminder.channel,
      // eslint-disable-next-line import/namespace -- re-exported through a nested export *
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  return (await Notifications.requestPermissionsAsync()).granted;
}

/**
 * Makes the phone's schedule match the settings: one daily notification at the
 * chosen time, or none. Safe to call again and again.
 */
export async function applyMorningReminder(
  reminder: MorningReminder,
  lang: Lang = 'en',
): Promise<void> {
  if (!canNotify) return;
  await Notifications.cancelScheduledNotificationAsync(MORNING_ID);
  if (!reminder.enabled) return;
  await Notifications.scheduleNotificationAsync({
    identifier: MORNING_ID,
    content: morningReminderText(lang),
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: reminder.time.hour,
      minute: reminder.time.minute,
      channelId: CHANNEL_ID,
    },
  });
}
