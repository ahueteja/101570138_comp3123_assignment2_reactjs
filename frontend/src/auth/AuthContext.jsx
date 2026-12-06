import { createContext, useContext, useEffect, useState } from 'react';
const AuthContext = createContext(null);
function readUser() {
  try { return JSON.parse(localStorage.getItem('user')) || null; } catch { return null; }
}
export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [user, setUser] = useState(readUser);
  const [sessionMessage, setSessionMessage] = useState('');
  function clear() {
    localStorage.removeItem('token'); localStorage.removeItem('user'); setToken(null); setUser(null);
  }
  useEffect(() => {
    const expired = () => { clear(); setSessionMessage('Your session has expired or is invalid. Please sign in again.'); };
    const sync = () => { setToken(localStorage.getItem('token')); setUser(readUser()); };
    window.addEventListener('session-expired', expired);
    window.addEventListener('storage', sync);
    return () => { window.removeEventListener('session-expired', expired); window.removeEventListener('storage', sync); };
  }, []);
  function login(data) {
    localStorage.setItem('token', data.token); localStorage.setItem('user', JSON.stringify(data.user));
    setToken(data.token); setUser(data.user); setSessionMessage('');
  }
  function logout() { clear(); setSessionMessage('You have been signed out.'); }
  return <AuthContext.Provider value={{ token, user, login, logout, sessionMessage, setSessionMessage }}>{children}</AuthContext.Provider>;
}
export function useAuth() { return useContext(AuthContext); }
