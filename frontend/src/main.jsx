import "leaflet/dist/leaflet.css";
import "./utils/leafletFix";
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import "leaflet-routing-machine/dist/leaflet-routing-machine.css";
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { PreferencesProvider } from './context/PreferencesContext.jsx'
import { ActivityProvider } from './context/ActivityContext.jsx'
import { NotificationProvider } from './context/NotificationContext.jsx'
import { UserActivityProvider } from './context/UserActivityContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <PreferencesProvider>
        <NotificationProvider>
          <ActivityProvider>
            <UserActivityProvider>
              <App />
            </UserActivityProvider>
          </ActivityProvider>
        </NotificationProvider>
      </PreferencesProvider>
    </AuthProvider>
  </StrictMode>,
);
