import { failuresStore } from '../../data/failures-store';
import {
  changePassword,
  deleteAccount,
  signInWait,
  signInWithPassword,
  signOutEverywhere,
  signUp,
  startAccount,
} from '../use-account';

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

type AuthError = { code?: string; status?: number } | null;
const mockAuth = {
  signInWithPassword: jest.fn(async (_: { email: string; password: string }) => ({
    error: null as AuthError,
  })),
  signUp: jest.fn(async (_: { email: string; password: string }) => ({
    data: { session: null as object | null, user: {} },
    error: null as AuthError,
  })),
  updateUser: jest.fn(async (_: { password: string }) => ({ error: null as AuthError })),
  signOut: jest.fn(async (_?: { scope: string }) => ({ error: null as AuthError })),
  resetPasswordForEmail: jest.fn(async () => ({ error: null })),
  onAuthStateChange: jest.fn(
    (listener: (event: string, session: { user: { email: string } } | null) => void) => {
      listener('INITIAL_SESSION', { user: { email: 'person@example.com' } });
      return { data: { subscription: { unsubscribe: jest.fn() } } };
    },
  ),
};
const mockRpc = jest.fn(async (_: string) => ({ error: null as AuthError }));
jest.mock('../../data/supabase', () => ({
  accountsConfigured: true,
  supabase: () => ({ auth: mockAuth, rpc: (name: string) => mockRpc(name) }),
  supabaseCloud: { fetchAll: async () => [], upsert: async () => {} },
}));

const wrong = { error: { code: 'invalid_credentials', status: 400 } };

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 11, 16, 9, 0), doNotFake: ['queueMicrotask'] });
  mockSaved.clear();
  failuresStore.resetForTests();
  jest.clearAllMocks();
});

afterEach(() => jest.useRealTimers());

describe('signing in (spec 032)', () => {
  it('sends the email trimmed and in lower case', async () => {
    await signInWithPassword('  Person@Example.COM ', 'secret-1234');
    expect(mockAuth.signInWithPassword).toHaveBeenCalledWith({
      email: 'person@example.com',
      password: 'secret-1234',
    });
  });

  it('waits after 5 wrong passwords, without even asking the server', async () => {
    mockAuth.signInWithPassword.mockResolvedValue(wrong);
    for (let i = 0; i < 5; i++) {
      expect(await signInWithPassword('person@example.com', `wrong-${i}`)).toBe('wrong');
    }
    expect(await signInWait()).toBe(30_000);
    mockAuth.signInWithPassword.mockClear();
    expect(await signInWithPassword('person@example.com', 'another-try')).toBe('wait');
    expect(mockAuth.signInWithPassword).not.toHaveBeenCalled();

    jest.advanceTimersByTime(30_000);
    mockAuth.signInWithPassword.mockResolvedValue({ error: null });
    expect(await signInWithPassword('person@example.com', 'right-one-1')).toBe('ok');
    expect(await signInWait()).toBe(0);
    expect(mockSaved.get('account.failures.v1')).toBe('[]');
  });

  it('keeps the wrong attempts on this device only', async () => {
    mockAuth.signInWithPassword.mockResolvedValue(wrong);
    await signInWithPassword('person@example.com', 'nope-nope-1');
    const { allStores } = jest.requireActual<typeof import('@/lib/kv-store')>('@/lib/kv-store');
    expect(allStores().map((s) => s.key)).not.toContain('account.failures.v1');
  });

  it('tells an unconfirmed email apart, and a network problem', async () => {
    mockAuth.signInWithPassword.mockResolvedValueOnce({ error: { code: 'email_not_confirmed' } });
    expect(await signInWithPassword('person@example.com', 'secret-1234')).toBe('unconfirmed');
    mockAuth.signInWithPassword.mockResolvedValueOnce({ error: { status: 500 } });
    expect(await signInWithPassword('person@example.com', 'secret-1234')).toBe('failed');
  });
});

describe('creating an account (spec 032)', () => {
  it('refuses a weak password before sending anything', async () => {
    expect(await signUp('person@example.com', 'password123')).toBe('weak');
    expect(await signUp('person@example.com', 'person-2026')).toBe('weak');
    expect(mockAuth.signUp).not.toHaveBeenCalled();
  });

  it('answers the same when the email already has an account', async () => {
    expect(await signUp('Person@example.com', 'Lune-verte-42')).toBe('sent');
    expect(mockAuth.signUp).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'person@example.com', password: 'Lune-verte-42' }),
    );
    mockAuth.signUp.mockResolvedValueOnce({
      data: { session: null, user: {} },
      error: { code: 'user_already_exists' },
    });
    expect(await signUp('person@example.com', 'Lune-verte-42')).toBe('sent');
  });

  it('goes straight in when the server needs no confirmation', async () => {
    mockAuth.signUp.mockResolvedValueOnce({ data: { session: {}, user: {} }, error: null });
    expect(await signUp('person@example.com', 'Lune-verte-42')).toBe('signedIn');
  });
});

describe('managing the account (spec 032)', () => {
  beforeEach(() => {
    startAccount();
  });

  it('checks the current password before changing it', async () => {
    mockAuth.signInWithPassword.mockResolvedValueOnce(wrong);
    expect(await changePassword('not-it-123', 'Lune-verte-42')).toBe('wrongCurrent');
    expect(mockAuth.updateUser).not.toHaveBeenCalled();

    mockAuth.signInWithPassword.mockResolvedValueOnce({ error: null });
    expect(await changePassword('the-old-one-1', 'Lune-verte-42')).toBe('ok');
    expect(mockAuth.updateUser).toHaveBeenCalledWith({ password: 'Lune-verte-42' });
  });

  it('refuses a weak new password', async () => {
    expect(await changePassword('the-old-one-1', 'short')).toBe('weak');
    expect(mockAuth.signInWithPassword).not.toHaveBeenCalled();
  });

  it('signs out every device', async () => {
    expect(await signOutEverywhere()).toBe(true);
    expect(mockAuth.signOut).toHaveBeenCalledWith({ scope: 'global' });
  });

  it('deletes the account on the server, then signs out here', async () => {
    expect(await deleteAccount()).toBe(true);
    expect(mockRpc).toHaveBeenCalledWith('delete_my_account');
    expect(mockAuth.signOut).toHaveBeenCalledWith({ scope: 'local' });

    mockRpc.mockResolvedValueOnce({ error: { status: 500 } });
    mockAuth.signOut.mockClear();
    expect(await deleteAccount()).toBe(false);
    expect(mockAuth.signOut).not.toHaveBeenCalled();
  });
});
