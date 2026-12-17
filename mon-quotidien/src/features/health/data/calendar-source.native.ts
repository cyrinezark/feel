import { EntityTypes, getCalendars, listEvents, requestCalendarPermissions } from 'expo-calendar';

import { localStamp, type CalendarSource } from './source-types';

/**
 * Every calendar the phone knows (iCloud, Google, Outlook… added in the phone's settings),
 * read only (spec 034). Only start times are kept, never titles.
 */
export const calendarSource: CalendarSource = {
  available: true,
  connect: async () => (await requestCalendarPermissions()).granted,
  read: async (from, to) => {
    const calendars = await getCalendars(EntityTypes.EVENT);
    if (calendars.length === 0) return [];
    const events = await listEvents(calendars, from, to);
    return events.flatMap((e) =>
      e.startDate === undefined
        ? []
        : [{ start: localStamp(new Date(e.startDate)), allDay: e.allDay === true }],
    );
  },
};
