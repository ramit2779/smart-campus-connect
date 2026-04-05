import { createContext, useContext } from 'react';
import { useAuth } from './AuthContext';

const UserContext = createContext();

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within UserProvider');
  }
  return context;
};

/**
 * UserProvider delegates to AuthContext so existing useUser() API is unchanged.
 * Auth state and session persistence live in AuthContext.
 */
export const UserProvider = ({ children }) => {
  const { user, login, logout, updateUser } = useAuth();
  return (
    <UserContext.Provider value={{ user, login, logout, updateUser }}>
      {children}
    </UserContext.Provider>
  );
};
