import { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";
import { UserProvider, useUser } from "./context/UserContext";
import { useNotification } from "./context/NotificationContext";
import { useActivity } from "./context/ActivityContext";
import ProtectedRoute from "./components/ProtectedRoute";
import { startEventEngine } from "./services/eventEngine";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Parking from "./pages/Parking";
import Events from "./pages/Events";
import Contacts from "./pages/Contacts";
import FormTeams from "./pages/FormTeams";
import RaiseQuery from "./pages/RaiseQuery";
import Announcements from "./pages/Announcements";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";
import AdminPanel from "./pages/AdminPanel";
import Help from "./pages/Help";
import Maps from "./pages/Maps";

const PublicRoute = ({ children }) => {
  const { user } = useUser();
  return !user ? children : <Navigate to="/dashboard" replace />;
};

function EventEngineStarter() {
  const { addNotification } = useNotification();
  const { addActivity } = useActivity();
  useEffect(() => {
    const stop = startEventEngine({ addNotification, addActivity });
    return stop;
  }, [addNotification, addActivity]);
  return null;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={
        <PublicRoute><Login /></PublicRoute>
      } />
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="parking" element={<ProtectedRoute><Parking /></ProtectedRoute>} />
        <Route path="events" element={<ProtectedRoute><Events /></ProtectedRoute>} />
        <Route path="contacts" element={<ProtectedRoute><Contacts /></ProtectedRoute>} />
        <Route path="form-teams" element={<ProtectedRoute><FormTeams /></ProtectedRoute>} />
        <Route path="raise-query" element={<ProtectedRoute><RaiseQuery /></ProtectedRoute>} />
        <Route path="announcements" element={<ProtectedRoute><Announcements /></ProtectedRoute>} />
        <Route path="analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
        <Route path="settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
        <Route path="help" element={<ProtectedRoute><Help /></ProtectedRoute>} />
        <Route path="maps" element={<ProtectedRoute><Maps /></ProtectedRoute>} />
        <Route path="admin" element={<ProtectedRoute requiredRole="admin"><AdminPanel /></ProtectedRoute>} />
      </Route>
    </Routes>
  );
}

function AppContent() {
  return (
    <Router>
      <EventEngineStarter />
      <AppRoutes />
      <Toaster theme="dark" position="top-right" toastOptions={{ classNames: { success: '!bg-accent !text-bg', error: '!bg-red-600 !text-white', info: '!bg-accent/90 !text-bg' } }} />
    </Router>
  );
}

export default function App() {
  return (
    <UserProvider>
      <AppContent />
    </UserProvider>
  );
}
