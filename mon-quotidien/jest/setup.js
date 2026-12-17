// Animations: plain views in tests (see reanimated-mock.js).
jest.mock('react-native-reanimated', () => require('./reanimated-mock'));
jest.mock('react-native-worklets', () => ({ scheduleOnRN: (fn, ...args) => fn(...args) }));

// Tests run as an iPhone, but the Apple Health, Health Connect and calendar libraries need a
// real phone build. Screens get the web versions (nothing to read); the sync is tested with
// pretend sources (spec 034).
jest.mock('@/features/health/data/health-source', () =>
  jest.requireActual('@/features/health/data/health-source.ts'),
);
jest.mock('@/features/health/data/calendar-source', () =>
  jest.requireActual('@/features/health/data/calendar-source.ts'),
);
