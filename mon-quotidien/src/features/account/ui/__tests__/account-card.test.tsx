import { fireEvent, render, screen } from '@testing-library/react-native';

import { languageStore } from '@/features/language/data/language-store';

import { AccountCard } from '../account-card';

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

const mockChange = jest.fn(async (_c: string, _n: string) => 'ok');
const mockDelete = jest.fn(async () => true);
const mockEverywhere = jest.fn(async () => true);
jest.mock('../use-account', () => ({
  useAccount: () => ({ email: 'person@example.com', ready: true, recovering: false }),
  changePassword: (c: string, n: string) => mockChange(c, n),
  deleteAccount: () => mockDelete(),
  signOutEverywhere: () => mockEverywhere(),
  signOut: jest.fn(),
}));
jest.mock('../../data/supabase', () => ({ accountsConfigured: true }));

beforeEach(() => {
  languageStore.resetForTests();
  jest.clearAllMocks();
});

describe('Account in Me (spec 032)', () => {
  it('changes the password after checking the new one is strong', async () => {
    await render(<AccountCard />);
    await fireEvent.press(screen.getByText('Change password'));
    await fireEvent.changeText(screen.getByLabelText('Current password'), 'old-one-123');
    await fireEvent.changeText(screen.getByLabelText('New password'), 'weak');
    await fireEvent.press(screen.getByText('Save the new password'));
    expect(await screen.findByText(/Choose a stronger password/)).toBeTruthy();
    expect(mockChange).not.toHaveBeenCalled();

    await fireEvent.changeText(screen.getByLabelText('New password'), 'Lune-verte-42');
    await fireEvent.press(screen.getByText('Save the new password'));
    expect(mockChange).toHaveBeenCalledWith('old-one-123', 'Lune-verte-42');
    expect(await screen.findByText('Password changed.')).toBeTruthy();
  });

  it('says when the current password is wrong', async () => {
    mockChange.mockResolvedValueOnce('wrongCurrent');
    await render(<AccountCard />);
    await fireEvent.press(screen.getByText('Change password'));
    await fireEvent.changeText(screen.getByLabelText('Current password'), 'not-it-123');
    await fireEvent.changeText(screen.getByLabelText('New password'), 'Lune-verte-42');
    await fireEvent.press(screen.getByText('Save the new password'));
    expect(await screen.findByText('The current password is not right.')).toBeTruthy();
  });

  it('signs out every device', async () => {
    await render(<AccountCard />);
    await fireEvent.press(screen.getByText('Sign out on every device'));
    expect(mockEverywhere).toHaveBeenCalled();
    expect(await screen.findByText(/Signed out everywhere/)).toBeTruthy();
  });

  it('only deletes the account once DELETE is typed', async () => {
    await render(<AccountCard />);
    await fireEvent.press(screen.getByText('Delete my account'));
    expect(screen.getByText(/everything saved in it, for good/)).toBeTruthy();

    await fireEvent.press(screen.getByText('Delete for good'));
    expect(mockDelete).not.toHaveBeenCalled();

    await fireEvent.changeText(screen.getByLabelText('Type DELETE to confirm.'), 'delete');
    await fireEvent.press(screen.getByText('Delete for good'));
    expect(mockDelete).toHaveBeenCalledTimes(1);
  });
});
