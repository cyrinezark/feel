import { useEffect, useSyncExternalStore } from 'react';

import { reminderStore } from '../data/reminder-store';
import type { TimeOfDay } from '../domain';
import { currentLang } from '@/features/language/ui/use-strings';
import { languageStore } from '@/features/language/data/language-store';
import { applyMorningReminder, askNotificationPermission } from './notifications';

/** Reminder settings, shared by every screen and updated live. */
export function useReminders() {
  useEffect(() => {
    reminderStore.load().catch(() => console.warn('Reminder settings could not be loaded.'));
  }, []);
  const { value, loaded } = useSyncExternalStore(
    reminderStore.subscribe,
    reminderStore.getSnapshot,
    reminderStore.getSnapshot,
  );
  return { reminders: value, loaded };
}

async function saveAndSchedule(change: Parameters<typeof reminderStore.update>[0]) {
  await reminderStore.update(change);
  await applyMorningReminder(reminderStore.getSnapshot().value.morning, currentLang());
}

/**
 * Turns the morning reminder on or off. Turning it on asks for permission first;
 * returns false (and leaves it off) if the phone says no.
 */
export async function setMorningEnabled(enabled: boolean): Promise<boolean> {
  if (enabled && !(await askNotificationPermission(currentLang()))) return false;
  await saveAndSchedule((r) => ({ ...r, morning: { ...r.morning, enabled } }));
  return true;
}

export async function setMorningTime(time: TimeOfDay): Promise<void> {
  await saveAndSchedule((r) => ({ ...r, morning: { ...r.morning, time } }));
}

/**
 * On app start: make sure the phone's schedule matches what is saved (a phone
 * restore or reinstall can drop scheduled notifications).
 */
export async function syncRemindersOnStart(): Promise<void> {
  await Promise.all([reminderStore.load(), languageStore.load()]);
  await applyMorningReminder(reminderStore.getSnapshot().value.morning, currentLang());
}

/** Re-schedules the notification in the new language when the language changes. */
export function rescheduleOnLanguageChange(): () => void {
  return languageStore.subscribe(() => {
    applyMorningReminder(reminderStore.getSnapshot().value.morning, currentLang()).catch(() =>
      console.warn('Reminders could not be scheduled.'),
    );
  });
}
