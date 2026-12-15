import { centsToInput, eurosToCents, formatCents, parseEuros, sumCents } from '../money';

describe('parseEuros', () => {
  it.each([
    // English style.
    ['12.50', 1250],
    ['1,084.96', 108496],
    ['€1,084.96', 108496],
    ['-3.4', -340],
    ['+20', 2000],
    ['12,345', 1234500],
    // French style, as on French bank statements.
    ['12,50', 1250],
    ['1 084,96 €', 108496],
    ['1.084,96', 108496],
    ['0,1', 10],
  ])('converts "%s" to %i cents', (input, expected) => {
    expect(parseEuros(input)).toBe(expected);
  });

  it.each(['', '   ', 'abc', '1,2,3', '12.5.3'])('rejects "%s"', (input) => {
    expect(parseEuros(input)).toBeNull();
  });
});

describe('eurosToCents', () => {
  it('rounds without floating-point errors', () => {
    expect(eurosToCents(0.1 + 0.2)).toBe(30);
    expect(eurosToCents(665.3)).toBe(66530);
  });
});

describe('formatCents', () => {
  it('shows amounts English style', () => {
    expect(formatCents(108496)).toBe('€1,084.96');
    expect(formatCents(-199)).toBe('-€1.99');
    expect(formatCents(0)).toBe('€0.00');
  });
});

describe('sumCents', () => {
  it('adds up, and is 0 for an empty list', () => {
    expect(sumCents([100, -50, 25])).toBe(75);
    expect(sumCents([])).toBe(0);
  });
});

describe('centsToInput', () => {
  it('gives plain editable text that parseEuros reads back', () => {
    expect(centsToInput(108496)).toBe('1084.96');
    expect(centsToInput(5)).toBe('0.05');
    expect(centsToInput(-1200)).toBe('-12.00');
    expect(parseEuros(centsToInput(108496))).toBe(108496);
  });
});
