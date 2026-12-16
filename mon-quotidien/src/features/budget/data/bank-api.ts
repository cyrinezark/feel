import { supabase } from '@/features/account/data/supabase';

/**
 * Calls Feel's bank server function (supabase/functions/bank), which holds the
 * Enable Banking key. The person's sign-in is sent along; the server checks it.
 */
export interface BankApi {
  banks(country: string): Promise<unknown>;
  start(input: {
    bank: string;
    country: string;
    state: string;
    redirectUrl: string;
    maxDays: number;
  }): Promise<string>;
  finish(code: string): Promise<unknown>;
  data(accountUid: string, dateFrom: string): Promise<unknown>;
  disconnect(): Promise<void>;
}

async function call(body: Record<string, unknown>): Promise<unknown> {
  const { data, error } = await supabase().functions.invoke('bank', { body });
  // The message stays vague on purpose: no bank details in logs.
  if (error) throw new Error('The bank could not be reached.');
  return data;
}

export const bankApi: BankApi = {
  banks: (country) => call({ action: 'banks', country }),
  async start(input) {
    const answer = await call({ action: 'start', ...input });
    if (
      typeof answer === 'object' &&
      answer !== null &&
      'url' in answer &&
      typeof answer.url === 'string'
    ) {
      return answer.url;
    }
    throw new Error('The bank gave no link.');
  },
  finish: (code) => call({ action: 'finish', code }),
  data: (accountUid, dateFrom) => call({ action: 'data', accountUid, dateFrom }),
  async disconnect() {
    await call({ action: 'disconnect' });
  },
};
