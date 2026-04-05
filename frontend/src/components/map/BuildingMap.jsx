import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { buildingMarkers, SRM_KTR_CENTER } from "../../data/buildingMarkersData.js";

export default function BuildingMap() {
  return (
    <div style={{ height: "600px", width: "100%", position: "relative" }}>
      <MapContainer
        center={SRM_KTR_CENTER}
        zoom={17}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {buildingMarkers.map((building) => (
          <Marker key={building.id} position={building.position}>
            <Popup>
              <div className="min-w-[200px] sm:min-w-[260px] space-y-2">
                <h3 className="font-semibold text-slate-900 text-base border-b border-slate-200 pb-1">
                  {building.name}
                </h3>
                <p className="text-slate-700 text-sm leading-relaxed">
                  {building.description}
                </p>
                {building.floors && (
                  <p className="text-slate-600 text-xs">
                    <span className="font-medium">Floors:</span> {building.floors}
                  </p>
                )}
                {building.highlights && (
                  <p className="text-slate-600 text-xs">
                    <span className="font-medium">Highlights:</span> {building.highlights}
                  </p>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
