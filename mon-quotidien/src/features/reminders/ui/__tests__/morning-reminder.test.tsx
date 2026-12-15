import { fireEvent, render as rtlRender, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import SettingsScreen from '@/app/settings';
import { reminderStore } from '../../data/reminder-store';
import { syncRemindersOnStart } from '../use-reminders';

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};
const render = (ui: ReactElement) =>
  rtlRender(<SafeAreaProvider initialMetrics={metrics}>{ui}</SafeAreaProvider>);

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

const mockPermission = { granted: true, canAskAgain: true };
const mockSchedule = jest.fn();
const mockCancel = jest.fn();
jest.mock('expo-notifications', () => ({
  SchedulableTriggerInputTypes: { DAILY: 'daily' },
  AndroidImportance: { DEFAULT: 3 },
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn(),
  getPermissionsAsync: async () => ({ ...mockPermission }),
  requestPermissionsAsync: async () => ({ ...mockPermission }),
  scheduleNotificationAsync: async (request: unknown) => mockSchedule(request),
  cancelScheduledNotificationAsync: async (id: string) => mockCancel(id),
}));

beforeEach(() => {
  mockSaved.clear();
  mockSchedule.mockClear();
  mockCancel.mockClear();
  mockPermission.granted = true;
  mockPermission.canAskAgain = true;
  reminderStore.resetForTests();
});

const toggle = () => screen.findByLabelText('Morning reminder');

describe('Morning reminder (spec 002)', () => {
  it('AC1: is off at first and nothing is scheduled', async () => {
    await render(<SettingsScreen />);
    expect((await toggle()).props.value).toBe(false);
    expect(screen.getByText('Off')).toBeTruthy();
    expect(mockSchedule).not.toHaveBeenCalled();
  });

  it('AC2: turning it on schedules one notification every day at 07:30', async () => {
    await render(<SettingsScreen />);
    await fireEvent(await toggle(), 'valueChange', true);

    expect(await screen.findByText('Every day at 07:30')).toBeTruthy();
    expect(mockSchedule).toHaveBeenCalledTimes(1);
    expect(mockSchedule.mock.calls[0][0]).toMatchObject({
      identifier: 'morning-reminder',
      content: { title: 'Good morning' },
      trigger: { type: 'daily', hour: 7, minute: 30 },
    });
  });

  it('AC3: changing the time replaces the notification', async () => {
    await render(<SettingsScreen />);
    await fireEvent(await toggle(), 'valueChange', true);
    const field = await screen.findByLabelText('Time (HH:MM)');
    await fireEvent.changeText(field, '6h45');
    await fireEvent(field, 'blur');

    expect(await screen.findByText('Every day at 06:45')).toBeTruthy();
    expect(mockCancel).toHaveBeenLastCalledWith('morning-reminder');
    expect(mockSchedule.mock.lastCall[0]).toMatchObject({ trigger: { hour: 6, minute: 45 } });
  });

  it('AC4: turning it off removes the notification', async () => {
    await render(<SettingsScreen />);
    await fireEvent(await toggle(), 'valueChange', true);
    mockSchedule.mockClear();
    await fireEvent(await toggle(), 'valueChange', false);

    expect(await screen.findByText('Off')).toBeTruthy();
    expect(mockCancel).toHaveBeenCalledWith('morning-reminder');
    expect(mockSchedule).not.toHaveBeenCalled();
  });

  it('AC5: if the phone blocks notifications, it stays off and says where to allow them', async () => {
    mockPermission.granted = false;
    mockPermission.canAskAgain = false;
    await render(<SettingsScreen />);
    await fireEvent(await toggle(), 'valueChange', true);

    expect(await screen.findByText(/allow them in your phone settings/)).toBeTruthy();
    expect((await toggle()).props.value).toBe(false);
    expect(mockSchedule).not.toHaveBeenCalled();
  });

  it('AC6: the choice is kept and rescheduled when the app opens again', async () => {
    await reminderStore.update((r) => ({
      ...r,
      morning: { enabled: true, time: { hour: 8, minute: 0 } },
    }));
    reminderStore.resetForTests(); // simulates closing the app
    await syncRemindersOnStart();

    expect(mockSchedule.mock.lastCall[0]).toMatchObject({ trigger: { hour: 8, minute: 0 } });
  });
});
