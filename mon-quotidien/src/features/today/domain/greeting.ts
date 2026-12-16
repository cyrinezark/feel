export type Greeting = 'morning' | 'afternoon' | 'evening' | 'night';

/** Which greeting to show at a given hour (0–23). */
export function greetingFor(hour: number): Greeting {
  if (hour >= 5 && hour <= 11) return 'morning';
  if (hour >= 12 && hour <= 17) return 'afternoon';
  if (hour >= 18 && hour <= 22) return 'evening';
  return 'night';
}
