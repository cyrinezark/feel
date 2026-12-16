import { fireEvent, render, screen } from '@testing-library/react-native';

import { languageStore } from '@/features/language/data/language-store';

import { medsStore } from '../../data/meds-store';
import { MedsCard } from '../meds-card';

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

beforeEach(() => {
  mockSaved.clear();
  languageStore.resetForTests();
  medsStore.resetForTests();
});

describe('Meds card', () => {
  it('adds a med with its time, then removes it', async () => {
    await render(<MedsCard />);
    expect(await screen.findByText('No meds yet.')).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText('Name'), 'Iron');
    await fireEvent.changeText(screen.getByLabelText('Time'), '13h');
    await fireEvent.press(screen.getByText('Add'));
    expect(await screen.findByText('Iron')).toBeTruthy();
    expect(screen.getByText('13:00')).toBeTruthy();

    await fireEvent.press(screen.getByLabelText('Remove Iron'));
    expect(await screen.findByText('No meds yet.')).toBeTruthy();
  });

  it('ignores an empty name or a wrong time', async () => {
    await render(<MedsCard />);
    await screen.findByText('No meds yet.');
    await fireEvent.press(screen.getByText('Add'));
    await fireEvent.changeText(screen.getByLabelText('Name'), 'Iron');
    await fireEvent.changeText(screen.getByLabelText('Time'), '25:00');
    await fireEvent.press(screen.getByText('Add'));
    expect(screen.getByText('No meds yet.')).toBeTruthy();
  });
});
