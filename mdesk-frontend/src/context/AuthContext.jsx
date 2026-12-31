import { createContext, useContext, useState } from "react";
import { authApi } from "../api/auth.api";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

function readSessionUser() {
  try {
    return JSON.parse(sessionStorage.getItem("authUser")) || null;
  } catch {
    return null;
  }
}

function saveSession({ user, token }) {
  sessionStorage.setItem("authUser", JSON.stringify(user));
  sessionStorage.setItem("authToken", token);
}

function clearSession() {
  sessionStorage.removeItem("authUser");
  sessionStorage.removeItem("authToken");
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readSessionUser);

  const login = async (credentials) => {
    const session = await authApi.login(credentials);
    saveSession(session);
    setUser(session.user);
    return session.user;
  };
  // The backend logs the new user in as part of signup, so we can use the account straight away.
  const signup = async (data) => {
    const session = await authApi.signup(data);
    saveSession(session);
    setUser(session.user);
    return session.user;
  };
  const logout = async () => {
    await authApi.logout().catch(() => {});
    clearSession();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
