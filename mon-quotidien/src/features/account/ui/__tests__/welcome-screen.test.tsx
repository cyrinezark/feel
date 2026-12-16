import { act, fireEvent, render as rtlRender, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { languageStore } from '@/features/language/data/language-store';
import { WelcomeScreen } from '../welcome-screen';

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};
const render = (ui: ReactElement) =>
  rtlRender(<SafeAreaProvider initialMetrics={metrics}>{ui}</SafeAreaProvider>);

const mockSignIn = jest.fn(async (_email: string, _password: string) => 'wrong');
const mockSignUp = jest.fn(async (_email: string, _password: string) => 'sent');
const mockReset = jest.fn(async (_email: string) => true);
const mockNewPassword = jest.fn(async (_password: string) => 'ok');
const mockWait = jest.fn(async () => 0);
jest.mock('../use-account', () => ({
  signInWithPassword: (email: string, password: string) => mockSignIn(email, password),
  signUp: (email: string, password: string) => mockSignUp(email, password),
  sendPasswordReset: (email: string) => mockReset(email),
  setNewPassword: (password: string) => mockNewPassword(password),
  signInWait: () => mockWait(),
}));

beforeEach(() => {
  languageStore.resetForTests();
  jest.clearAllMocks();
});

const typeIn = async (email: string, password: string) => {
  await fireEvent.changeText(screen.getByLabelText('Email'), email);
  await fireEvent.changeText(screen.getByLabelText('Password'), password);
};

/** The tab and the button both say "Sign in": the button is the last one. */
const signInButton = () => screen.getAllByText('Sign in').at(-1) ?? screen.getByText('Sign in');

describe('Sign in (spec 032)', () => {
  it('checks the email before asking the server', async () => {
    await render(<WelcomeScreen />);
    await typeIn('cyrine', 'whatever-1234');
    await fireEvent.press(signInButton());
    expect(await screen.findByText('Check the email address.')).toBeTruthy();
    expect(mockSignIn).not.toHaveBeenCalled();
  });

  it('signs in, and gives the same answer whether the email or the password is wrong', async () => {
    await render(<WelcomeScreen />);
    await typeIn('person@example.com', 'longenough1');
    await fireEvent.press(signInButton());
    expect(mockSignIn).toHaveBeenCalledWith('person@example.com', 'longenough1');
    expect(await screen.findByText('Wrong email or password.')).toBeTruthy();
  });

  it('after too many wrong passwords, counts down and blocks the button', async () => {
    jest.useFakeTimers({ doNotFake: ['queueMicrotask'] });
    mockWait.mockResolvedValue(30_000);
    await render(<WelcomeScreen />);
    await typeIn('person@example.com', 'longenough1');
    await fireEvent.press(signInButton());
    expect(
      await screen.findByText(/Too many tries on this device. Try again in 0:30/),
    ).toBeTruthy();

    mockSignIn.mockClear();
    await fireEvent.press(signInButton());
    expect(mockSignIn).not.toHaveBeenCalled();

    for (let second = 0; second < 31; second++) {
      await act(async () => {
        jest.advanceTimersByTime(1000);
      });
    }
    expect(screen.queryByText(/Too many tries/)).toBeNull();
    mockWait.mockResolvedValue(0);
    jest.useRealTimers();
  });

  it('says when the email is not confirmed yet', async () => {
    mockSignIn.mockResolvedValueOnce('unconfirmed');
    await render(<WelcomeScreen />);
    await typeIn('person@example.com', 'longenough1');
    await fireEvent.press(signInButton());
    expect(await screen.findByText(/Confirm your email first/)).toBeTruthy();
  });
});

describe('Create an account (spec 032)', () => {
  const openSignUp = async () => {
    await render(<WelcomeScreen />);
    await fireEvent.press(screen.getByText('Create an account'));
  };

  it('shows the strength and each rule while typing', async () => {
    await openSignUp();
    await typeIn('cyrine@example.com', 'cyrine1');
    expect(screen.getByLabelText('Password strength: Weak')).toBeTruthy();
    expect(screen.getByText('At least 10 characters')).toBeTruthy();

    await fireEvent.changeText(screen.getByLabelText('Password'), 'Lune-verte-42');
    expect(screen.getByLabelText('Password strength: Strong')).toBeTruthy();
  });

  it('refuses a weak password without asking the server', async () => {
    await openSignUp();
    await typeIn('person@example.com', 'password123');
    await fireEvent.changeText(screen.getByLabelText('Type it again'), 'password123');
    await fireEvent.press(screen.getByText('Create my account'));
    expect(await screen.findByText(/Choose a stronger password/)).toBeTruthy();
    expect(mockSignUp).not.toHaveBeenCalled();
  });

  it('asks for the password twice', async () => {
    await openSignUp();
    await typeIn('person@example.com', 'Lune-verte-42');
    await fireEvent.changeText(screen.getByLabelText('Type it again'), 'Lune-verte-4');
    expect(screen.getAllByText('The two passwords are not the same.').length).toBeGreaterThan(0);
    await fireEvent.press(screen.getByText('Create my account'));
    expect(mockSignUp).not.toHaveBeenCalled();
  });

  it('creates the account and never says whether the email was already used', async () => {
    await openSignUp();
    await typeIn('person@example.com', 'Lune-verte-42');
    await fireEvent.changeText(screen.getByLabelText('Type it again'), 'Lune-verte-42');
    await fireEvent.press(screen.getByText('Create my account'));
    expect(mockSignUp).toHaveBeenCalledWith('person@example.com', 'Lune-verte-42');
    expect(await screen.findByText('Check your email')).toBeTruthy();
    expect(
      screen.getByText(/If person@example.com can be used, a link is on its way/),
    ).toBeTruthy();

    await fireEvent.press(screen.getByText('Back to sign in'));
    expect(screen.getByText('Forgot your password?')).toBeTruthy();
  });
});

describe('Forgotten password (spec 032)', () => {
  it('sends a link to choose a new password', async () => {
    await render(<WelcomeScreen />);
    await fireEvent.press(screen.getByText('Forgot your password?'));
    await fireEvent.changeText(screen.getByLabelText('Email'), 'person@example.com');
    await fireEvent.press(screen.getByText('Send the link'));
    expect(mockReset).toHaveBeenCalledWith('person@example.com');
    expect(await screen.findByText(/choose your new password/)).toBeTruthy();
  });

  it('after the reset link, saves a strong new password typed twice', async () => {
    await render(<WelcomeScreen recovering />);
    await fireEvent.changeText(screen.getByLabelText('New password'), 'short');
    await fireEvent.changeText(screen.getByLabelText('Type it again'), 'short');
    await fireEvent.press(screen.getByText('Save and continue'));
    expect(mockNewPassword).not.toHaveBeenCalled();

    await fireEvent.changeText(screen.getByLabelText('New password'), 'a-new-password-7');
    await fireEvent.changeText(screen.getByLabelText('Type it again'), 'a-new-password-7');
    await fireEvent.press(screen.getByText('Save and continue'));
    expect(mockNewPassword).toHaveBeenCalledWith('a-new-password-7');
  });
});
