// Feel's bank connection (spec 016), a Supabase Edge Function (Deno).
// Holds the Enable Banking private key, which must never be in the app. Every call needs a
// signed-in person; account data is only fetched for accounts that person linked.
// Secrets: ENABLE_BANKING_APP_ID, ENABLE_BANKING_PRIVATE_KEY (PEM). Never logs amounts.

import { createClient } from 'npm:@supabase/supabase-js@2';

const API = 'https://api.enablebanking.com';
const ALLOWED_ORIGINS = ['https://cyrinezark.github.io', 'http://localhost:8081'];
const ALLOWED_REDIRECTS = [
  'https://cyrinezark.github.io/feel/budget',
  'http://localhost:8081/budget',
];
const MAX_CONSENT_DAYS = 180;
const MAX_PAGES = 10;

const cors = (origin: string | null) => ({
  'Access-Control-Allow-Origin':
    origin && ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  Vary: 'Origin',
});

// ---- JWT signed with the application's private key (RS256, at most 24 h) ----

const b64url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
const text64 = (value: object) => b64url(new TextEncoder().encode(JSON.stringify(value)));

function pemBytes(pem: string): Uint8Array {
  const body = pem.replace(/-----[^-]+-----/g, '').replace(/\s/g, '');
  return Uint8Array.from(atob(body), (c) => c.charCodeAt(0));
}

/** Wraps an "RSA PRIVATE KEY" (PKCS#1) in PKCS#8, which WebCrypto needs. */
function pkcs1To8(pkcs1: Uint8Array): Uint8Array {
  const len = (n: number) =>
    n < 128
      ? [n]
      : n < 256
        ? [0x81, n]
        : n < 65536
          ? [0x82, n >> 8, n & 255]
          : [0x83, n >> 16, (n >> 8) & 255, n & 255];
  const algorithm = [
    0x30, 0x0d, 0x06, 0x09, 0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01, 0x01, 0x05, 0x00,
  ];
  const octet = [0x04, ...len(pkcs1.length), ...pkcs1];
  const inner = [0x02, 0x01, 0x00, ...algorithm, ...octet];
  return new Uint8Array([0x30, ...len(inner.length), ...inner]);
}

let keyPromise: Promise<CryptoKey> | null = null;
function signingKey(): Promise<CryptoKey> {
  const pem = Deno.env.get('ENABLE_BANKING_PRIVATE_KEY') ?? '';
  keyPromise ??= crypto.subtle.importKey(
    'pkcs8',
    pem.includes('BEGIN RSA PRIVATE KEY') ? pkcs1To8(pemBytes(pem)) : pemBytes(pem),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  return keyPromise;
}

async function bankToken(): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const head = text64({ typ: 'JWT', alg: 'RS256', kid: Deno.env.get('ENABLE_BANKING_APP_ID') });
  const body = text64({
    iss: 'enablebanking.com',
    aud: 'api.enablebanking.com',
    iat: now,
    exp: now + 3600,
  });
  const signature = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    await signingKey(),
    new TextEncoder().encode(`${head}.${body}`),
  );
  return `${head}.${body}.${b64url(new Uint8Array(signature))}`;
}

async function bank(path: string, init: RequestInit = {}): Promise<unknown> {
  const response = await fetch(`${API}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${await bankToken()}`, 'Content-Type': 'application/json' },
  });
  if (!response.ok) throw new HttpError(502, `bank answered ${response.status}`);
  return response.json();
}

class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

// ---- input checks ----

const str = (v: unknown, max: number): string => {
  if (typeof v !== 'string' || v.length === 0 || v.length > max)
    throw new HttpError(400, 'bad input');
  return v;
};
const country = (v: unknown) => {
  const c = str(v, 2).toUpperCase();
  if (!/^[A-Z]{2}$/.test(c)) throw new HttpError(400, 'bad country');
  return c;
};
const date = (v: unknown) => {
  const d = str(v, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) throw new HttpError(400, 'bad date');
  return d;
};

type Json = Record<string, unknown>;
const isJson = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v);

// ---- actions ----

Deno.serve(async (request) => {
  const origin = request.headers.get('Origin');
  const headers = { ...cors(origin), 'Content-Type': 'application/json' };
  if (request.method === 'OPTIONS') return new Response('ok', { headers });
  const reply = (status: number, body: unknown) =>
    new Response(JSON.stringify(body), { status, headers });

  try {
    if (request.method !== 'POST') throw new HttpError(405, 'POST only');
    // The person's own token: the database then only shows their rows (row-level security).
    const db = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: { headers: { Authorization: request.headers.get('Authorization') ?? '' } },
      },
    );
    const { data: who, error: whoError } = await db.auth.getUser();
    if (whoError || !who.user) throw new HttpError(401, 'sign in first');

    const input: unknown = await request.json();
    if (!isJson(input)) throw new HttpError(400, 'bad input');

    switch (input.action) {
      case 'banks': {
        const answer = await bank(`/aspsps?country=${country(input.country)}&psu_type=personal`);
        const list = isJson(answer) && Array.isArray(answer.aspsps) ? answer.aspsps : [];
        return reply(200, {
          banks: list.filter(isJson).map((b) => ({
            name: b.name,
            country: b.country,
            logo: b.logo,
            maxDays:
              typeof b.maximum_consent_validity === 'number'
                ? Math.floor(b.maximum_consent_validity / 86400)
                : 90,
          })),
        });
      }

      case 'start': {
        const redirect = str(input.redirectUrl, 200);
        if (!ALLOWED_REDIRECTS.includes(redirect)) throw new HttpError(400, 'redirect not allowed');
        const days = Math.min(MAX_CONSENT_DAYS, Math.max(1, Number(input.maxDays) || 90));
        const answer = await bank('/auth', {
          method: 'POST',
          body: JSON.stringify({
            access: { valid_until: new Date(Date.now() + days * 86400_000).toISOString() },
            aspsp: { name: str(input.bank, 100), country: country(input.country) },
            state: str(input.state, 100),
            redirect_url: redirect,
            psu_type: 'personal',
          }),
        });
        if (!isJson(answer) || typeof answer.url !== 'string') throw new HttpError(502, 'no link');
        return reply(200, { url: answer.url });
      }

      case 'finish': {
        const answer = await bank('/sessions', {
          method: 'POST',
          body: JSON.stringify({ code: str(input.code, 500) }),
        });
        if (!isJson(answer) || typeof answer.session_id !== 'string')
          throw new HttpError(502, 'no session');
        const accounts = (Array.isArray(answer.accounts) ? answer.accounts : []).filter(isJson);
        const aspsp = isJson(answer.aspsp) ? answer.aspsp : {};
        const access = isJson(answer.access) ? answer.access : {};
        const validUntil =
          typeof access.valid_until === 'string' ? access.valid_until : new Date().toISOString();
        const { error } = await db.from('bank_sessions').insert({
          session_id: answer.session_id,
          bank: String(aspsp.name ?? 'Bank').slice(0, 100),
          country: String(aspsp.country ?? 'FR').slice(0, 2),
          account_uids: accounts.map((a) => String(a.uid)),
          valid_until: validUntil,
        });
        if (error) throw new HttpError(500, 'could not save the connection');
        return reply(200, {
          sessionId: answer.session_id,
          bank: aspsp.name,
          validUntil,
          // Only what the app shows: no full IBAN is kept on the server.
          accounts: accounts.map((a) => ({
            uid: a.uid,
            name: a.name,
            product: a.product,
            account_id: { iban: isJson(a.account_id) ? a.account_id.iban : undefined },
          })),
        });
      }

      case 'data': {
        const uid = str(input.accountUid, 100);
        const { data: rows } = await db.from('bank_sessions').select('account_uids, valid_until');
        const mine = (rows ?? []).some(
          (r) => Array.isArray(r.account_uids) && r.account_uids.includes(uid),
        );
        if (!mine) throw new HttpError(403, 'not your account');
        const balances = await bank(`/accounts/${encodeURIComponent(uid)}/balances`);
        const transactions: unknown[] = [];
        let next: string | null = null;
        for (let page = 0; page < MAX_PAGES; page++) {
          const query = new URLSearchParams({ date_from: date(input.dateFrom) });
          if (next) query.set('continuation_key', next);
          const answer = await bank(`/accounts/${encodeURIComponent(uid)}/transactions?${query}`);
          if (isJson(answer) && Array.isArray(answer.transactions))
            transactions.push(...answer.transactions);
          next =
            isJson(answer) && typeof answer.continuation_key === 'string'
              ? answer.continuation_key
              : null;
          if (!next) break;
        }
        return reply(200, { balances, transactions: { transactions } });
      }

      case 'disconnect': {
        const { data: rows } = await db.from('bank_sessions').select('session_id');
        for (const row of rows ?? []) {
          await bank(`/sessions/${encodeURIComponent(String(row.session_id))}`, {
            method: 'DELETE',
          }).catch(() => null);
        }
        await db.from('bank_sessions').delete().eq('user_id', who.user.id);
        return reply(200, { ok: true });
      }

      default:
        throw new HttpError(400, 'unknown action');
    }
  } catch (error) {
    const status = error instanceof HttpError ? error.status : 500;
    // Only the kind of problem is logged, never bank data.
    console.error('bank function:', status, error instanceof Error ? error.message : 'error');
    return reply(status, {
      error: status === 500 || !(error instanceof Error) ? 'server error' : error.message,
    });
  }
});
