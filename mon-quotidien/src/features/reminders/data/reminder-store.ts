import { createKvStore } from '@/lib/kv-store';

import { parseReminderSettings } from './reminder-settings';

/** Reminder settings kept on the phone, shared by every screen. */
export const reminderStore = createKvStore('reminders.settings.v1', parseReminderSettings);
