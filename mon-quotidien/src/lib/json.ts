/** Parses saved text, or gives undefined when there is none or it is damaged. */
export function parseJson(json: string | null): unknown {
  if (json === null) return undefined;
  try {
    const value: unknown = JSON.parse(json);
    return value;
  } catch {
    return undefined;
  }
}
