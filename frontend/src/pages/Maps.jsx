import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useUser } from "../context/UserContext";
import BuildingMap from "../components/map/BuildingMap";
import GoogleCampusMap from "../components/map/GoogleCampusMap";

const TABS = [
  { id: "google", label: "Google Maps" },
  { id: "osm",    label: "OpenStreetMap" },
];

export default function Maps() {
  const { user } = useUser();
  const [activeTab, setActiveTab] = useState("google");

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-display mb-2">
          Campus Map
        </h1>
        <p className="text-slate-400 text-sm sm:text-base">
          Click a building marker to view details. Main Block, Hi-Tech, CRC, Library, and more.
        </p>
      </div>

      {/* Tab switcher */}
      <div className="flex gap-1 p-1 mb-4 rounded-xl w-fit" style={{ backgroundColor: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200"
            style={
              activeTab === tab.id
                ? { backgroundColor: '#62D84E', color: '#0B1220' }
                : { backgroundColor: 'transparent', color: '#94a3b8' }
            }
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="rounded-xl2 overflow-hidden border border-borderSoft shadow-soft bg-surfaceCard">
        {activeTab === "google" ? <GoogleCampusMap /> : <BuildingMap />}
      </div>
    </div>
  );
}
