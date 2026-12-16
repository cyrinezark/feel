// Animations: plain views in tests (see reanimated-mock.js).
jest.mock('react-native-reanimated', () => require('./reanimated-mock'));
jest.mock('react-native-worklets', () => ({ scheduleOnRN: (fn, ...args) => fn(...args) }));
