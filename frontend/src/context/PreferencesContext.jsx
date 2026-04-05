import { createContext, useContext, useState, useCallback, useEffect } from 'react';

const PreferencesContext = createContext(null);

const STORAGE_KEY = 'campuslink-preferences';

const PREF_DEFAULTS = {
  notificationsEnabled: true,
  activityTrackingEnabled: true,
  darkMode: true,
  animationsEnabled: true,
  compactMode: false,
  parkingAlerts: true,
  announcementsAlerts: true,
  queryUpdatesAlerts: true,
};

function getStoredPreferences() {
  try {
    if (typeof window === 'undefined') return PREF_DEFAULTS;
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return PREF_DEFAULTS;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return PREF_DEFAULTS;
    return {
      notificationsEnabled: typeof parsed.notificationsEnabled === 'boolean' ? parsed.notificationsEnabled : PREF_DEFAULTS.notificationsEnabled,
      activityTrackingEnabled: typeof parsed.activityTrackingEnabled === 'boolean' ? parsed.activityTrackingEnabled : PREF_DEFAULTS.activityTrackingEnabled,
      darkMode: typeof parsed.darkMode === 'boolean' ? parsed.darkMode : PREF_DEFAULTS.darkMode,
      animationsEnabled: typeof parsed.animationsEnabled === 'boolean' ? parsed.animationsEnabled : PREF_DEFAULTS.animationsEnabled,
      compactMode: typeof parsed.compactMode === 'boolean' ? parsed.compactMode : PREF_DEFAULTS.compactMode,
      parkingAlerts: typeof parsed.parkingAlerts === 'boolean' ? parsed.parkingAlerts : PREF_DEFAULTS.parkingAlerts,
      announcementsAlerts: typeof parsed.announcementsAlerts === 'boolean' ? parsed.announcementsAlerts : PREF_DEFAULTS.announcementsAlerts,
      queryUpdatesAlerts: typeof parsed.queryUpdatesAlerts === 'boolean' ? parsed.queryUpdatesAlerts : PREF_DEFAULTS.queryUpdatesAlerts,
    };
  } catch {
    return PREF_DEFAULTS;
  }
}

export const PreferencesProvider = ({ children }) => {
  const [preferences, setPreferences] = useState(getStoredPreferences);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      // ignore quota / private mode
    }
  }, [preferences]);

  const toggleNotifications = useCallback(() => {
    setPreferences((prev) => ({ ...prev, notificationsEnabled: !prev.notificationsEnabled }));
  }, []);

  const toggleActivityTracking = useCallback(() => {
    setPreferences((prev) => ({ ...prev, activityTrackingEnabled: !prev.activityTrackingEnabled }));
  }, []);

  const toggleDarkMode = useCallback(() => {
    setPreferences((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  }, []);

  const toggleAnimations = useCallback(() => {
    setPreferences((prev) => ({ ...prev, animationsEnabled: !prev.animationsEnabled }));
  }, []);

  const toggleCompactMode = useCallback(() => {
    setPreferences((prev) => ({ ...prev, compactMode: !prev.compactMode }));
  }, []);

  const toggleParkingAlerts = useCallback(() => {
    setPreferences((prev) => ({ ...prev, parkingAlerts: !prev.parkingAlerts }));
  }, []);

  const toggleAnnouncementsAlerts = useCallback(() => {
    setPreferences((prev) => ({ ...prev, announcementsAlerts: !prev.announcementsAlerts }));
  }, []);

  const toggleQueryUpdatesAlerts = useCallback(() => {
    setPreferences((prev) => ({ ...prev, queryUpdatesAlerts: !prev.queryUpdatesAlerts }));
  }, []);

  const value = {
    ...preferences,
    toggleNotifications,
    toggleActivityTracking,
    toggleDarkMode,
    toggleAnimations,
    toggleCompactMode,
    toggleParkingAlerts,
    toggleAnnouncementsAlerts,
    toggleQueryUpdatesAlerts,
  };

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
};

export const usePreferences = () => {
  const context = useContext(PreferencesContext);
  if (!context) {
    throw new Error('usePreferences must be used within PreferencesProvider');
  }
  return context;
};
