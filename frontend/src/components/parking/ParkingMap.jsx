import { useState } from "react";
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export default function ParkingMap() {
  const [clickedPosition, setClickedPosition] = useState(null);

  return (
    <div style={{ height: "600px", width: "100%", position: "relative" }}>
      <MapContainer
        center={[12.8230, 80.0444]}
        zoom={17}
        style={{ height: "100%", width: "100%" }}
        whenCreated={(map) => {
          map.on("click", function (e) {
            setClickedPosition([e.latlng.lat, e.latlng.lng]);
          });
        }}
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {clickedPosition && <Marker position={clickedPosition} />}
      </MapContainer>
    </div>
  );
}
