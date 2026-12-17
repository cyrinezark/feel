import type { CalendarSource } from './source-types';

/** No calendar access on the web: open Feel on the phone (spec 034). */
export const calendarSource: CalendarSource = {
  available: false,
  connect: async () => false,
  read: async () => [],
};
