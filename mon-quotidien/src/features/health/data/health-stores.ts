import { parseJson } from '@/lib/json';
import { isRecord } from '@/lib/guards';
import { createKvStore } from '@/lib/kv-store';

import { readCalendar, readHealthData } from '../domain';

/** Nights, steps, workouts and periods read from the phone. Health data: never synced. */
export const healthDataStore = createKvStore(
  'health.data.v1',
  (json) => readHealthData(parseJson(json)),
  {
    sync: false,
  },
);

/** First event of each day, from the phone's calendars. Never synced. */
export const calendarStore = createKvStore('calendar.v1', (json) => readCalendar(parseJson(json)), {
  sync: false,
});

export interface Connections {
  health: boolean;
  calendar: boolean;
}

function readConnections(value: unknown): Connections {
  return {
    health: isRecord(value) && value.health === true,
    calendar: isRecord(value) && value.calendar === true,
  };
}

/** What this phone was allowed to read. Per device, so never synced. */
export const connectionsStore = createKvStore(
  'connections.v1',
  (json) => readConnections(parseJson(json)),
  { sync: false },
);
