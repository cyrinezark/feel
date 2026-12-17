import { startsStore } from '@/features/cycle/data/cycle-store';
import { gymStore } from '@/features/gym/data/gym-store';
import { healthStore } from '@/features/profile/data/profile-store';
import { allStores } from '@/lib/kv-store';

import { calendarStore, connectionsStore, healthDataStore } from '../health-stores';
import {
  connectCalendar,
  connectHealth,
  disconnectHealth,
  syncCalendar,
  syncHealth,
} from '../health-sync';
import type { CalendarSource, HealthRead, HealthSource } from '../source-types';

const mockSaved = new Map<string, string>();
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: {
    getItemAsync: async (key: string) => mockSaved.get(key) ?? null,
    setItemAsync: async (key: string, value: string) => {
      mockSaved.set(key, value);
    },
  },
}));

const saved = (key: string) => JSON.parse(mockSaved.get(key) ?? 'null');
const now = new Date(2026, 11, 16, 9, 0);

const watchWeek: HealthRead = {
  sleep: [
    { start: '2026-12-15T23:20', end: '2026-12-16T03:00', asleep: true },
    { start: '2026-12-16T03:10', end: '2026-12-16T07:05', asleep: true },
  ],
  steps: [
    { date: '2026-12-16', count: 1800 },
    { date: '2026-12-15', count: 9000 },
  ],
  workouts: [{ date: '2026-12-14', minutes: 50 }],
  flowDays: ['2026-12-10', '2026-12-11'],
};

function fakeHealth(read: HealthRead = watchWeek, allow = true) {
  const source: HealthSource & { reads: [Date, Date][] } = {
    kind: 'appleHealth',
    reads: [],
    available: async () => true,
    connect: async () => allow,
    read: async (from, to) => {
      source.reads.push([from, to]);
      return read;
    },
  };
  return source;
}

beforeEach(() => {
  mockSaved.clear();
  for (const s of [
    healthDataStore,
    calendarStore,
    connectionsStore,
    gymStore,
    startsStore,
    healthStore,
  ])
    s.resetForTests();
});

describe('reading the phone and watches (spec 034)', () => {
  it('connects, reads 45 days, and fills Sleep, Gym and the cycle', async () => {
    const source = fakeHealth();
    expect(await connectHealth(source, now)).toBe(true);
    expect(source.reads[0]?.[0]).toEqual(new Date(2026, 10, 1));
    expect(saved('health.data.v1')).toMatchObject({
      nights: [{ date: '2026-12-16', bed: 1400, wake: 425, asleep: 220 + 235 }],
      steps: { '2026-12-16': 1800, '2026-12-15': 9000 },
      periodStarts: ['2026-12-10'],
    });
    expect(saved('gym.v1').done).toEqual(['2026-12-14']);
    expect(saved('cycle.starts.v1')).toEqual(['2026-12-10']);
    expect(saved('profile.health.v1').lastPeriod).toBe('2026-12-10');
  });

  it('does nothing when the person says no', async () => {
    expect(await connectHealth(fakeHealth(watchWeek, false), now)).toBe(false);
    expect(saved('connections.v1')).toEqual({ health: false, calendar: false });
    expect(saved('health.data.v1')).toBeNull();
  });

  it('reads again only after 2 hours, then just the last week', async () => {
    const source = fakeHealth();
    await connectHealth(source, now);
    await syncHealth(source, new Date(2026, 11, 16, 10, 0));
    expect(source.reads).toHaveLength(1);
    await syncHealth(source, new Date(2026, 11, 16, 11, 30));
    expect(source.reads[1]?.[0]).toEqual(new Date(2026, 11, 9));
  });

  it('forgets everything read when disconnected', async () => {
    await connectHealth(fakeHealth(), now);
    await disconnectHealth();
    expect(saved('health.data.v1').nights).toEqual([]);
    expect(saved('connections.v1').health).toBe(false);
  });

  it('never sends health or calendar data to the account', () => {
    const synced = allStores().map((s) => s.key);
    for (const key of ['health.data.v1', 'calendar.v1', 'connections.v1'])
      expect(synced).not.toContain(key);
  });
});

describe('reading the calendar (spec 034)', () => {
  it('keeps only when each day starts', async () => {
    const source: CalendarSource = {
      available: true,
      connect: async () => true,
      read: async () => [
        { start: '2026-12-17T07:30', allDay: false },
        { start: '2026-12-17T12:00', allDay: false },
        { start: '2026-12-18T00:00', allDay: true },
      ],
    };
    expect(await connectCalendar(source, now)).toBe(true);
    const first = saved('calendar.v1').first;
    expect(first['2026-12-17']).toBe(450);
    expect(first['2026-12-18']).toBeNull();
    await syncCalendar(source, now);
    expect(Object.keys(first)).toHaveLength(8);
  });

  it('is not offered on the web', async () => {
    const web: CalendarSource = {
      available: false,
      connect: async () => true,
      read: async () => [],
    };
    expect(await connectCalendar(web, now)).toBe(false);
  });
});
