import { useEffect } from 'react';
import { AppState } from 'react-native';

import { useStore } from '@/hooks/use-store';
import { addDays, todayIso } from '@/lib/dates';

import { calendarSource } from '../data/calendar-source';
import { healthSource } from '../data/health-source';
import { calendarStore, connectionsStore, healthDataStore } from '../data/health-stores';
import {
  connectCalendar,
  connectHealth,
  disconnectCalendar,
  disconnectHealth,
  syncCalendar,
  syncHealth,
} from '../data/health-sync';
import { lastNight, weekAverage } from '../domain';

/** What was read from the phone, for Sleep, Today and Me (spec 034). */
export function useHealth() {
  const connections = useStore(connectionsStore);
  const data = useStore(healthDataStore);
  const calendar = useStore(calendarStore);
  const today = todayIso();
  return {
    loaded: connections.loaded && data.loaded && calendar.loaded,
    kind: healthSource.kind,
    calendarAvailable: calendarSource.available,
    connections: connections.value,
    data: data.value,
    calendar: calendar.value,
    lastNight: lastNight(data.value.nights, today),
    weekAverage: weekAverage(data.value.nights, today),
    stepsToday: data.value.steps[today] ?? null,
    /** First event tomorrow, when the calendar is connected. */
    firstTomorrow: connections.value.calendar
      ? (calendar.value.first[addDays(today, 1)] ?? null)
      : null,
  };
}

/** Reads the phone when the app opens and each time it comes back (at most every hour or two). */
export function useHealthAutoSync() {
  useEffect(() => {
    const run = () => {
      syncHealth(healthSource).catch(() => console.warn('Health data could not be read.'));
      syncCalendar(calendarSource).catch(() => console.warn('Calendars could not be read.'));
    };
    run();
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') run();
    });
    return () => sub.remove();
  }, []);
}

export const connectPhoneHealth = () => connectHealth(healthSource);
export const connectPhoneCalendar = () => connectCalendar(calendarSource);
export { disconnectCalendar, disconnectHealth };
