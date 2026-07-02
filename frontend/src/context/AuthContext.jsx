import { createContext, useContext, useEffect, useState } from "react";
import { loginRequest, registerRequest } from "../api/authApi";

const AuthContext = createContext(null);
const STORAGE_KEY = "reservation_user";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [user]);

  const login = async (email, password) => {
    const data = await loginRequest({ email, password });
    setUser(data);
    return data;
  };

  const register = async (name, email, password) => {
    const data = await registerRequest({ name, email, password });
    setUser(data);
    return data;
  };

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
