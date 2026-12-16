import { formatTime } from '@/features/reminders/domain';

import type { ClockMinutes } from '../domain';

/** 462 → "07:42". */
export function clockText(minutes: ClockMinutes): string {
  return formatTime({ hour: Math.floor(minutes / 60), minute: minutes % 60 });
}
