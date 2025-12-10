import React, { createContext, useState, useEffect } from 'react';
import { setLogoutState } from '../utils/axiosInstance';

export const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    const userData = localStorage.getItem('user');

    if (token && userData) {
      setUser(JSON.parse(userData));
    } else {
      setUser(null);
    }
  }, []);

  const login = (userData, token) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('accessToken', token);
    setLogoutState(false); // Reset flag on login
  };

  const logout = () => {
    setLogoutState(true); // Mark logout in progress
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('accessToken');
    // Reset flag after a short delay (to avoid blocking future requests)
    setTimeout(() => setLogoutState(false), 1000);
  };

  return (
    <UserContext.Provider value={{ user, login, logout }}>
      {children}
    </UserContext.Provider>
  );
};