"use client";

import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // { username, name }

  useEffect(() => {
    const saved = localStorage.getItem("patientos-user");
    if (saved) setUser(JSON.parse(saved));
  }, []);

  const login = (userObj) => {
    setUser(userObj);
    localStorage.setItem("patientos-user", JSON.stringify(userObj));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("patientos-user");
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
