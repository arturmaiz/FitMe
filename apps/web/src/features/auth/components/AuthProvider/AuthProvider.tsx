import { useQueryClient } from '@tanstack/react-query';
import { type ReactNode, useEffect, useMemo, useState } from 'react';

import type { Session } from '@shared/api/supabaseClient';

import { getSession, onAuthChange } from '../../api/auth.api';
import { AuthContext } from '../../model/authContext';

interface AuthProviderProps {
  children: ReactNode;
}

/** Tracks the Supabase session and drops cached user data when the user changes. */
export const AuthProvider = ({ children }: AuthProviderProps) => {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    getSession()
      .then((current) => {
        if (isMounted) setSession(current);
      })
      .catch(() => {
        if (isMounted) setSession(null);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    const unsubscribe = onAuthChange((next) => {
      setSession((previous) => {
        if (previous?.user.id !== next?.user.id) queryClient.clear();
        return next;
      });
      setIsLoading(false);
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [queryClient]);

  const value = useMemo(() => ({ session, isLoading }), [session, isLoading]);

  return <AuthContext value={value}>{children}</AuthContext>;
};
