import { createContext, useContext, useState, useCallback } from 'react';
import { usePreferences } from './PreferencesContext';

const ActivityContext = createContext(null);

export const ActivityProvider = ({ children }) => {
  const [activities, setActivities] = useState([]);
  const { activityTrackingEnabled } = usePreferences();

  const addActivity = useCallback((title, description, type) => {
    if (!activityTrackingEnabled) return null;
    const id = Date.now();
    const activity = {
      id,
      title,
      description,
      type,
      timestamp: new Date().toISOString(),
    };
    setActivities((prev) => [activity, ...prev]);
    return id;
  }, [activityTrackingEnabled]);

  const value = {
    activities,
    addActivity,
  };

  return (
    <ActivityContext.Provider value={value}>
      {children}
    </ActivityContext.Provider>
  );
};

export const useActivity = () => {
  const context = useContext(ActivityContext);
  if (!context) {
    throw new Error('useActivity must be used within ActivityProvider');
  }
  return context;
};
