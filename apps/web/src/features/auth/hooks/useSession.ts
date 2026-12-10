import { useContext } from 'react';

import { AuthContext, type AuthState } from '../model/authContext';

export const useSession = (): AuthState => {
  const state = useContext(AuthContext);
  if (!state) throw new Error('useSession must be used inside <AuthProvider>');
  return state;
};
