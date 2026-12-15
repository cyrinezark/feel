import { planSync } from '../sync-plan';

const morning = '2026-12-15T08:00:00.000Z';
const evening = '2026-12-15T20:00:00.000Z';

describe('planSync', () => {
  it('does nothing when there is nothing anywhere', () => {
    expect(planSync(null, null)).toBe('none');
  });

  it('sends what only this device has', () => {
    expect(planSync(morning, null)).toBe('push');
  });

  it('takes what only the account has (a new phone)', () => {
    expect(planSync(null, morning)).toBe('pull');
  });

  it('keeps the most recent change', () => {
    expect(planSync(morning, evening)).toBe('pull');
    expect(planSync(evening, morning)).toBe('push');
    expect(planSync(evening, evening)).toBe('none');
  });
});
