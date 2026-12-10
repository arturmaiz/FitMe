import { createContext } from 'react';

import type { Session } from '@shared/api/supabaseClient';

export interface AuthState {
  session: Session | null;
  isLoading: boolean;
}

export const AuthContext = createContext<AuthState | null>(null);
