import { unwrap } from '@shared/api/apiError';
import { supabase, type Session } from '@shared/api/supabaseClient';

import type { Credentials } from '../model/auth.schema';

export const getSession = async (): Promise<Session | null> =>
  unwrap(await supabase.auth.getSession()).session;

export const onAuthChange = (callback: (session: Session | null) => void): (() => void) => {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session);
  });
  return () => {
    data.subscription.unsubscribe();
  };
};

export const signIn = async ({ email, password }: Credentials): Promise<void> => {
  unwrap(await supabase.auth.signInWithPassword({ email, password }));
};

/** Returns true when the account still needs email confirmation before it can sign in. */
export const signUp = async ({ email, password }: Credentials): Promise<boolean> => {
  const data = unwrap(
    await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/` },
    }),
  );
  return data.session === null;
};

export const signOut = async (): Promise<void> => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};
