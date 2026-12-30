import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    const expired = () => { if (active) setUser(null); };
    window.addEventListener('campusconnect:expired', expired);
    if (localStorage.getItem('campusconnect_session')) {
      api.get('/auth/me').then(({ data }) => { if (active) setUser(data.user); })
        .catch(() => { if (active) { localStorage.removeItem('campusconnect_session'); setUser(null); } })
        .finally(() => { if (active) setLoading(false); });
    } else setLoading(false);
    return () => { active = false; window.removeEventListener('campusconnect:expired', expired); };
  }, []);
  async function signIn(values, register = false, expectedRole = null) {
    const { data } = await api.post('/auth/' + (register ? 'register' : 'login'), values);
    if (expectedRole && data.user.role !== expectedRole) { const error = new Error('Role mismatch'); error.roleMismatch = true; throw error; }
    localStorage.setItem('campusconnect_session', data.token);
    setUser(data.user);
    return data.user;
  }
  async function signOut() {
    let revoked = true;
    try { await api.post('/auth/logout'); } catch { revoked = false; }
    finally { localStorage.removeItem('campusconnect_session'); setUser(null); }
    return revoked;
  }
  return <AuthContext.Provider value={{ user, loading, signIn, signOut }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);