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

const mockSend = jest.fn(async (_email: string) => true);
const mockCode = jest.fn(async (_email: string, _code: string) => false);
jest.mock('../use-account', () => ({
  sendSignInEmail: (email: string) => mockSend(email),
  signInWithCode: (email: string, code: string) => mockCode(email, code),
}));

beforeEach(() => {
  languageStore.resetForTests();
  mockSend.mockClear();
  mockCode.mockClear();
});

describe('Welcome screen', () => {
  it('does nothing until the email looks like one', async () => {
    await render(<WelcomeScreen />);
    await fireEvent.changeText(screen.getByLabelText('Email'), 'cyrine');
    await fireEvent.press(screen.getByText('Continue with email'));
    expect(mockSend).not.toHaveBeenCalled();
  });

  it('sends the email, then takes the code from it', async () => {
    await render(<WelcomeScreen />);
    await fireEvent.changeText(screen.getByLabelText('Email'), ' person@example.com ');
    await fireEvent.press(screen.getByText('Continue with email'));
    expect(mockSend).toHaveBeenCalledWith(' person@example.com ');
    expect(await screen.findByText('Check your email')).toBeTruthy();

    await fireEvent.changeText(screen.getByLabelText('Or type the code from the email'), '123 456');
    await fireEvent.press(screen.getByText('Sign in with the code'));
    expect(mockCode).toHaveBeenCalledWith('person@example.com', '123 456');
    expect(await screen.findByText(/That code did not work/)).toBeTruthy();

    await fireEvent.press(screen.getByText('Use another email'));
    expect(screen.getByText('Continue with email')).toBeTruthy();
  });
});
