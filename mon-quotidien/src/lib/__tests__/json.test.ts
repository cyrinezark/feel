import { parseJson } from '../json';

describe('parseJson', () => {
  it('reads saved text, and gives undefined for nothing or damaged text', () => {
    expect(parseJson('{"a":1}')).toEqual({ a: 1 });
    expect(parseJson(null)).toBeUndefined();
    expect(parseJson('{oops')).toBeUndefined();
  });
});
