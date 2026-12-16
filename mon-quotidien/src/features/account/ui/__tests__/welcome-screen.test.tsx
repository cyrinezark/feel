import { fireEvent, render as rtlRender, screen } from '@testing-library/react-native';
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
const mockSignUp = jest.fn(async (_email: string, _password: string) => 'confirm');
const mockReset = jest.fn(async (_email: string) => true);
const mockNewPassword = jest.fn(async (_password: string) => true);
jest.mock('../use-account', () => ({
  signInWithPassword: (email: string, password: string) => mockSignIn(email, password),
  signUp: (email: string, password: string) => mockSignUp(email, password),
  sendPasswordReset: (email: string) => mockReset(email),
  setNewPassword: (password: string) => mockNewPassword(password),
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

describe('Welcome screen', () => {
  it('checks the email and the password length before asking the server', async () => {
    await render(<WelcomeScreen />);
    await typeIn('cyrine', 'longenough');
    await fireEvent.press(signInButton());
    expect(await screen.findByText('Check the email address.')).toBeTruthy();

    await typeIn('person@example.com', 'short');
    await fireEvent.press(signInButton());
    expect(await screen.findByText(/at least 8 characters/)).toBeTruthy();
    expect(mockSignIn).not.toHaveBeenCalled();
  });

  it('signs in with email and password, and says when they are wrong', async () => {
    await render(<WelcomeScreen />);
    await typeIn('person@example.com', 'longenough');
    await fireEvent.press(signInButton());
    expect(mockSignIn).toHaveBeenCalledWith('person@example.com', 'longenough');
    expect(await screen.findByText('Wrong email or password.')).toBeTruthy();
  });

  it('creates an account, then asks to confirm the email', async () => {
    await render(<WelcomeScreen />);
    await fireEvent.press(screen.getByText('Create an account'));
    await typeIn('person@example.com', 'longenough');
    await fireEvent.press(screen.getByText('Create my account'));
    expect(mockSignUp).toHaveBeenCalledWith('person@example.com', 'longenough');
    expect(await screen.findByText('Check your email')).toBeTruthy();

    await fireEvent.press(screen.getByText('Back to sign in'));
    expect(screen.getByText('Forgot your password?')).toBeTruthy();
  });

  it('sends a link to choose a new password', async () => {
    await render(<WelcomeScreen />);
    await fireEvent.press(screen.getByText('Forgot your password?'));
    await fireEvent.changeText(screen.getByLabelText('Email'), 'person@example.com');
    await fireEvent.press(screen.getByText('Send the link'));
    expect(mockReset).toHaveBeenCalledWith('person@example.com');
    expect(await screen.findByText(/choose your new password/)).toBeTruthy();
  });

  it('after the reset link, saves the new password', async () => {
    await render(<WelcomeScreen recovering />);
    await fireEvent.changeText(screen.getByLabelText('New password'), 'a-new-password');
    await fireEvent.press(screen.getByText('Save and continue'));
    expect(mockNewPassword).toHaveBeenCalledWith('a-new-password');
  });
});
