import type { ShareState } from '../domain';
import { supabase } from './supabase';
import type { Cloud, CloudRow } from './sync';

export type JoinResult = 'ok' | 'badCode' | 'full' | 'already' | 'failed';
export type InviteResult = { code: string } | { error: 'full' | 'failed' };

/** The shared home on the server (supabase/migrations/…_shared_home.sql), kept abstract for tests. */
export interface ShareApi {
  load: () => Promise<ShareState>;
  invite: (myName: string) => Promise<InviteResult>;
  join: (code: string, myName: string) => Promise<JoinResult>;
  leave: () => Promise<boolean>;
  cloud: (shareId: string) => Cloud;
  /** Calls `onChange` when someone else changes a shared value; returns a stop function. */
  watch: (shareId: string, onChange: () => void) => () => void;
}

const said = (message: string, word: string) => message.includes(word);

export const shareApi: ShareApi = {
  async load() {
    const { data: user } = await supabase().auth.getUser();
    const me = user.user?.id;
    const { data, error } = await supabase()
      .from('share_members')
      .select('share_id, user_id, name, joined_at')
      .order('joined_at');
    if (error || !me) return { shareId: null, members: [] };
    const rows = data ?? [];
    return {
      shareId: rows.length > 0 ? String(rows[0]?.share_id) : null,
      members: rows.map((r) => ({ name: String(r.name), me: r.user_id === me })),
    };
  },
  async invite(myName) {
    const { data, error } = await supabase().rpc('create_share_invite', { my_name: myName });
    if (error) return { error: said(error.message, 'share_full') ? 'full' : 'failed' };
    return typeof data === 'string' ? { code: data } : { error: 'failed' };
  },
  async join(code, myName) {
    const { error } = await supabase().rpc('join_share', { invite: code, my_name: myName });
    if (!error) return 'ok';
    if (said(error.message, 'bad_code')) return 'badCode';
    if (said(error.message, 'share_full')) return 'full';
    if (said(error.message, 'already_shared')) return 'already';
    return 'failed';
  },
  async leave() {
    const { error } = await supabase().rpc('leave_share');
    return !error;
  },
  cloud(shareId) {
    return {
      async fetchAll() {
        const { data, error } = await supabase()
          .from('shared_data')
          .select('key, value, updated_at')
          .eq('share_id', shareId);
        if (error) throw new Error('Could not read the shared home.');
        return (data ?? []).map((row): CloudRow => ({
          key: String(row.key),
          json: JSON.stringify(row.value),
          updatedAt: new Date(String(row.updated_at)).toISOString(),
        }));
      },
      async upsert(rows) {
        const { error } = await supabase()
          .from('shared_data')
          .upsert(
            rows.map((r) => ({
              share_id: shareId,
              key: r.key,
              value: JSON.parse(r.json),
              updated_at: r.updatedAt,
            })),
          );
        if (error) throw new Error('Could not save to the shared home.');
      },
    };
  },
  watch(shareId, onChange) {
    const channel = supabase()
      .channel(`shared-${shareId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'shared_data', filter: `share_id=eq.${shareId}` },
        () => onChange(),
      )
      .subscribe();
    return () => {
      void supabase().removeChannel(channel);
    };
  },
};
