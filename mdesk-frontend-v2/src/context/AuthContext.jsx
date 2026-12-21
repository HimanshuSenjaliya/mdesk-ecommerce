import { createContext, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/auth.api';
import { readStorage, writeStorage } from '../utils/storage';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readStorage('user', null));
  useEffect(() => writeStorage('user', user), [user]);

  const login = async credentials => {
    const loggedIn = await authApi.login(credentials);
    setUser(loggedIn);
    return loggedIn;
  };
  // The backend logs the new user in as part of signup, so we can use the account straight away.
  const signup = async data => {
    const created = await authApi.signup(data);
    setUser(created);
    return created;
  };
  const logout = async () => {
    await authApi.logout().catch(() => {});
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, login, signup, logout }}>{children}</AuthContext.Provider>;
}