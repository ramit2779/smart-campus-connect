import { createContext, useContext, useState, useCallback } from 'react';
import { usePreferences } from './PreferencesContext';

const NotificationContext = createContext(null);

const VALID_TYPES = ['parking', 'query', 'announcement', 'info'];

function normalizeType(type) {
  return VALID_TYPES.includes(type) ? type : 'info';
}

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const { notificationsEnabled } = usePreferences();

  const addNotification = useCallback((titleOrObj, message, type = 'info') => {
    if (!notificationsEnabled) return null;
    const id = Date.now();
    const isObj = titleOrObj && typeof titleOrObj === 'object' && !Array.isArray(titleOrObj);
    const title = isObj ? titleOrObj.title : titleOrObj;
    const msg = isObj ? titleOrObj.message : message;
    const typ = isObj ? normalizeType(titleOrObj.type) : normalizeType(type);
    const notification = {
      id,
      type: typ,
      title: title ?? '',
      message: msg ?? '',
      read: false,
      timestamp: new Date().toISOString(),
    };
    setNotifications((prev) => [...prev, notification]);
    return id;
  }, [notificationsEnabled]);

  const markAsRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  const removeNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const value = {
    notifications,
    addNotification,
    markAsRead,
    clearAll,
    removeNotification,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within NotificationProvider');
  }
  return context;
};
