import { createContext, useContext, useState, useCallback, useMemo } from "react";

const MAX_LOG_ENTRIES = 200;

const PATH_TO_LABEL = {
  "/dashboard": "Dashboard",
  "/parking": "Parking",
  "/form-teams": "Teams",
  "/announcements": "Announcements",
  "/raise-query": "Raise Query",
  "/events": "Events",
  "/contacts": "Contacts",
  "/analytics": "Analytics",
  "/settings": "Settings",
  "/admin": "Admin",
};

const getLabel = (pathname) =>
  PATH_TO_LABEL[pathname] ?? pathname.split("/").filter(Boolean)[0]?.replace(/-/g, " ") ?? pathname;

function getMostUsedAndSlot(log) {
  if (!log.length) return { mostUsedPath: null, mostUsedLabel: null, mostActiveSlot: null };

  const byPath = {};
  const byHour = {};
  for (const { pathname, timestamp } of log) {
    byPath[pathname] = (byPath[pathname] ?? 0) + 1;
    const hour = new Date(timestamp).getHours();
    byHour[hour] = (byHour[hour] ?? 0) + 1;
  }

  const sortedPaths = Object.entries(byPath).sort((a, b) => b[1] - a[1]);
  const [mostUsedPath] = sortedPaths[0] ?? [];
  const secondPath = sortedPaths.find(([p]) => p !== "/dashboard")?.[0] ?? mostUsedPath;
  const suggestPath = mostUsedPath === "/dashboard" ? secondPath : mostUsedPath;
  const mostUsedLabel = suggestPath ? getLabel(suggestPath) : null;

  const sortedHours = Object.entries(byHour).sort((a, b) => b[1] - a[1]);
  const [hourNum] = sortedHours[0] ?? [];
  const mostActiveSlot =
    hourNum != null
      ? `${hourNum === 0 ? 12 : hourNum > 12 ? hourNum - 12 : hourNum} ${hourNum < 12 ? "AM" : "PM"}`
      : null;

  return {
    mostUsedPath: suggestPath,
    mostUsedLabel,
    mostActiveSlot,
    rawMostUsedPath: mostUsedPath,
  };
}

const UserActivityContext = createContext(null);

export function UserActivityProvider({ children }) {
  const [userActivityLog, setUserActivityLog] = useState([]);

  const logActivity = useCallback((pathname) => {
    if (!pathname || pathname === "/login") return;
    setUserActivityLog((prev) => {
      const next = [{ pathname, timestamp: Date.now() }, ...prev].slice(0, MAX_LOG_ENTRIES);
      return next;
    });
  }, []);

  const suggestion = useMemo(
    () => getMostUsedAndSlot(userActivityLog),
    [userActivityLog]
  );

  const value = useMemo(
    () => ({
      userActivityLog,
      logActivity,
      mostUsedModule: suggestion.mostUsedLabel,
      mostUsedPath: suggestion.mostUsedPath,
      mostActiveTimeSlot: suggestion.mostActiveSlot,
    }),
    [userActivityLog, logActivity, suggestion.mostUsedLabel, suggestion.mostUsedPath, suggestion.mostActiveSlot]
  );

  return (
    <UserActivityContext.Provider value={value}>
      {children}
    </UserActivityContext.Provider>
  );
}

export function useUserActivity() {
  const ctx = useContext(UserActivityContext);
  if (!ctx) throw new Error("useUserActivity must be used within UserActivityProvider");
  return ctx;
}
