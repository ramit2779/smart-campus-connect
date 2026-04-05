import { useEffect, useRef, useState, useCallback } from 'react';
import { GoogleMap, useLoadScript, Marker, InfoWindow, DirectionsRenderer } from '@react-google-maps/api';
import { VITE_GOOGLE_MAPS_API_KEY } from '../../config/env';
import { buildingMarkers, SRM_KTR_CENTER } from '../../data/buildingMarkersData';
import { getBackendApiUrl } from '../../config/env';

const MAP_CENTER = { lat: SRM_KTR_CENTER[0], lng: SRM_KTR_CENTER[1] };

const MAP_OPTIONS = {
  mapTypeId: 'roadmap',
  mapTypeControl: true,
  mapTypeControlOptions: { position: 3 },
  fullscreenControl: true,
  streetViewControl: false,
  zoomControl: true,
  clickableIcons: false,
  styles: [{ featureType: 'poi', elementType: 'labels', stylers: [{ visibility: 'off' }] }],
};

const DIRECTIONS_RENDER_OPTIONS = {
  suppressMarkers: true,           // keep our custom markers visible
  polylineOptions: { strokeColor: '#2563eb', strokeWeight: 5, strokeOpacity: 0.85 },
};

const toLatLng = ([lat, lng]) => ({ lat, lng });

/** Build a Google Maps navigation URL. Includes origin when available. */
function googleMapsNavUrl(destLat, destLng, originLat, originLng) {
  const dest = `${destLat},${destLng}`;
  const base = `https://www.google.com/maps/dir/?api=1&destination=${dest}&travelmode=driving`;
  return originLat != null && originLng != null
    ? `${base}&origin=${originLat},${originLng}`
    : base;
}

function parkingIcon(color) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="40" viewBox="0 0 32 40">
    <path d="M16 0C7.16 0 0 7.16 0 16c0 10.5 16 24 16 24S32 26.5 32 16C32 7.16 24.84 0 16 0z" fill="${color}" stroke="#fff" stroke-width="2"/>
    <text x="16" y="20" text-anchor="middle" font-size="13" font-weight="bold" fill="#fff" font-family="Arial,sans-serif">P</text>
  </svg>`;
  return { url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`, scaledSize: { width: 28, height: 35 } };
}

function parkingColor(zone) {
  if (zone.percentage >= 90) return '#dc2626';
  if (zone.percentage >= 60) return '#f59e0b';
  return '#16a34a';
}

function parkingStatusLabel(zone) {
  if (zone.percentage >= 90) return 'Full';
  if (zone.percentage >= 60) return 'Busy';
  return 'Available';
}

const PARKING_FETCH_INTERVAL = 30000;

// Must be a stable module-level constant — inline array causes useLoadScript to reload every render
const MAPS_LIBRARIES = ['geometry'];

// Log masked key at module load (runs once, not on every render)
if (!VITE_GOOGLE_MAPS_API_KEY) {
  console.error('[GoogleCampusMap] VITE_GOOGLE_MAPS_API_KEY is not set in .env');
} else {
  console.log('[GoogleCampusMap] API key loaded:', VITE_GOOGLE_MAPS_API_KEY.slice(0, 4) + '****…');
}

// ── Main component ──────────────────────────────────────────────────────────

export default function GoogleCampusMap() {
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: VITE_GOOGLE_MAPS_API_KEY,
    libraries: MAPS_LIBRARIES,   // stable reference — must not be inline
  });

  const mapRef = useRef(null);

  // User location
  const [userLocation, setUserLocation]   = useState(null);
  const [locationError, setLocationError] = useState('');
  const [locating, setLocating]           = useState(false);

  // Map selections
  const [selectedBuilding, setSelectedBuilding] = useState(null);
  const [selectedParking,  setSelectedParking]  = useState(null);

  // Parking data
  const [parkingZones,   setParkingZones]   = useState([]);
  const [parkingLoading, setParkingLoading] = useState(true);
  const [parkingError,   setParkingError]   = useState(false);

  // Navigation / directions
  const [directions,      setDirections]      = useState(null);   // DirectionsResult
  const [navZone,         setNavZone]         = useState(null);   // zone currently navigating to
  const [navLoading,      setNavLoading]      = useState(false);
  const [navError,        setNavError]        = useState('');
  const [navFallbackUrl,  setNavFallbackUrl]  = useState('');     // "Open in Google Maps" link on failure
  const [routeInfo,       setRouteInfo]       = useState(null);   // { distance, duration }
  const [rerouteNotif,    setRerouteNotif]    = useState('');     // toast message during re-routing

  // Nearest-spot loading (separate from regular nav)
  const [nearestLoading, setNearestLoading] = useState(false);

  // Mobile UI state
  const [legendOpen, setLegendOpen] = useState(false);

  // Refs for values needed inside setInterval without stale closures
  const navZoneRef      = useRef(null);
  const userLocationRef = useRef(null);
  const reroutingRef    = useRef(false);   // guards against concurrent re-route calls

  // ── Geolocation ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (!navigator.geolocation) { setLocationError('Geolocation not supported by your browser.'); return; }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => { setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }); setLocating(false); },
      ()    => { setLocationError('Location access denied — showing campus center.'); setLocating(false); },
      { timeout: 8000, maximumAge: 60000 }
    );
  }, []);

  // Keep refs in sync with state (needed for interval callbacks)
  useEffect(() => { navZoneRef.current = navZone; }, [navZone]);
  useEffect(() => { userLocationRef.current = userLocation; }, [userLocation]);

  // Auto-dismiss re-route notification after 4 s
  useEffect(() => {
    if (!rerouteNotif) return;
    const t = setTimeout(() => setRerouteNotif(''), 4000);
    return () => clearTimeout(t);
  }, [rerouteNotif]);

  // ── Directions (imperative — avoids render-loop of DirectionsService component) ──
  // MUST be declared before the re-routing useEffect that lists it as a dependency.
  // Declaring it after causes a TDZ ReferenceError on first render → blank screen.
  const requestDirections = useCallback((origin, destination, zone) => {
    if (!window.google?.maps) {
      console.error('[Directions] window.google.maps not available — SDK not loaded yet');
      setNavError('Maps SDK not ready. Please wait and try again.');
      return;
    }
    if (!origin || typeof origin.lat !== 'number' || typeof origin.lng !== 'number') {
      console.error('[Directions] Invalid origin:', origin);
      setNavError('Your location is not valid. Please allow location access and retry.');
      return;
    }
    if (!destination || typeof destination.lat !== 'number' || typeof destination.lng !== 'number') {
      console.error('[Directions] Invalid destination:', destination);
      setNavError('Parking zone coordinates are missing.');
      return;
    }

    console.log('[Directions] Requesting route:', {
      origin: `${origin.lat.toFixed(5)},${origin.lng.toFixed(5)}`,
      destination: `${destination.lat.toFixed(5)},${destination.lng.toFixed(5)}`,
      zone: zone?.name,
    });

    setNavLoading(true);
    setNavError('');
    setNavFallbackUrl('');
    setDirections(null);
    setRouteInfo(null);
    setNavZone(zone);

    const mapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${origin.lat},${origin.lng}&destination=${destination.lat},${destination.lng}&travelmode=driving`;

    const svc = new window.google.maps.DirectionsService();
    svc.route(
      {
        origin:      new window.google.maps.LatLng(origin.lat, origin.lng),
        destination: new window.google.maps.LatLng(destination.lat, destination.lng),
        travelMode:  window.google.maps.TravelMode.DRIVING,
      },
      (result, status) => {
        console.log('[Directions] API response status:', status, result);
        setNavLoading(false);
        if (status === 'OK') {
          setDirections(result);
          const leg = result.routes[0]?.legs[0];
          if (leg) setRouteInfo({ distance: leg.distance.text, duration: leg.duration.text });
          if (mapRef.current) mapRef.current.fitBounds(result.routes[0].bounds);
        } else if (status === 'REQUEST_DENIED') {
          console.error('[Directions] REQUEST_DENIED — check HTTP referrer restrictions on key.');
          setNavError('Route unavailable in-app.');
          setNavFallbackUrl(mapsUrl);
          setNavZone(null);
        } else if (status === 'ZERO_RESULTS') {
          setNavError('No drivable route found to this parking zone.');
          setNavFallbackUrl(mapsUrl);
          setNavZone(null);
        } else if (status === 'INVALID_REQUEST') {
          console.error('[Directions] INVALID_REQUEST:', { origin, destination });
          setNavError('Invalid location data for route request.');
          setNavFallbackUrl(mapsUrl);
          setNavZone(null);
        } else if (status === 'NOT_FOUND') {
          console.error('[Directions] NOT_FOUND:', { origin, destination });
          setNavError('Could not locate origin or destination on the map.');
          setNavFallbackUrl(mapsUrl);
          setNavZone(null);
        } else {
          console.error('[Directions] Unexpected status:', status);
          setNavError(`Directions failed (${status}).`);
          setNavFallbackUrl(mapsUrl);
          setNavZone(null);
        }
      }
    );
  }, []);

  // ── Dynamic re-routing poll (7 s, active only while navigating) ──────────
  useEffect(() => {
    if (!navZone) return;   // no-op when not navigating

    const checkAndReroute = async () => {
      const zone = navZoneRef.current;
      const loc  = userLocationRef.current;
      if (!zone || !loc || reroutingRef.current) return;

      try {
        const res = await fetch(getBackendApiUrl('/parking/live'));
        if (!res.ok) return;
        const zones   = await res.json();
        const updated = zones.find((z) => z.id === zone.id);

        // Re-route if the current target zone has become full
        if (!updated || updated.available === 0) {
          console.log('[ReRoute] Zone full:', zone.name, '— finding nearest alternative');
          reroutingRef.current = true;
          setRerouteNotif('Re-routing to new spot…');

          try {
            const nearRes = await fetch(
              `${getBackendApiUrl('/parking/nearest')}?lat=${loc.lat}&lng=${loc.lng}`
            );
            if (!nearRes.ok) throw new Error('No spots available');
            const newZone = await nearRes.json();

            // Avoid re-routing to the same (still-full) zone
            if (newZone.id === zone.id) {
              console.warn('[ReRoute] Nearest returned the same full zone — skipping');
              setRerouteNotif('All nearby spots are full.');
              return;
            }

            console.log('[ReRoute] Re-routing to:', newZone.name);
            setRerouteNotif(`Re-routing to: ${newZone.name}`);
            // requestDirections updates navZone internally, which restarts this effect
            requestDirections(loc, { lat: newZone.lat, lng: newZone.lng }, newZone);
          } catch (err) {
            console.error('[ReRoute] Nearest API failed:', err.message);
            setRerouteNotif('All spots full — no route available.');
          } finally {
            reroutingRef.current = false;
          }
        }
      } catch (err) {
        console.error('[ReRoute] Poll error:', err.message);
      }
    };

    const id = setInterval(checkAndReroute, 7000);
    return () => clearInterval(id);
  }, [navZone, requestDirections]);   // restarts whenever the target zone changes

  // ── Parking zones ────────────────────────────────────────────────────────
  const fetchParking = useCallback(async () => {
    try {
      const res = await fetch(getBackendApiUrl('/parking/live'));
      if (!res.ok) throw new Error();
      setParkingZones(await res.json());
      setParkingError(false);
    } catch { setParkingError(true); }
    finally  { setParkingLoading(false); }
  }, []);

  useEffect(() => {
    fetchParking();
    const id = setInterval(fetchParking, PARKING_FETCH_INTERVAL);
    return () => clearInterval(id);
  }, [fetchParking]);

  const clearRoute = useCallback(() => {
    setDirections(null);
    setNavZone(null);
    setRouteInfo(null);
    setNavError('');
    setNavFallbackUrl('');
    setRerouteNotif('');
    reroutingRef.current = false;
  }, []);

  // Navigate to a specific parking zone
  const navigateTo = useCallback((zone) => {
    if (!userLocation) { setNavError('Enable location access to use navigation.'); return; }
    setSelectedParking(null);
    requestDirections(userLocation, { lat: zone.lat, lng: zone.lng }, zone);
  }, [userLocation, requestDirections]);

  // Navigate to nearest available spot (uses backend API)
  const navigateToNearest = useCallback(async () => {
    if (!userLocation) { setNavError('Enable location access to use navigation.'); return; }
    setNearestLoading(true);
    setNavError('');
    try {
      const res = await fetch(
        `${getBackendApiUrl('/parking/nearest')}?lat=${userLocation.lat}&lng=${userLocation.lng}`
      );
      if (!res.ok) throw new Error((await res.json()).message ?? 'No spots available');
      const zone = await res.json();
      requestDirections(userLocation, { lat: zone.lat, lng: zone.lng }, zone);
    } catch (err) {
      setNavError(err.message || 'Could not find nearest parking.');
    } finally {
      setNearestLoading(false);
    }
  }, [userLocation, requestDirections]);

  const onMapLoad = useCallback((map) => {
    mapRef.current = map;
    console.log('[GoogleCampusMap] Map instance ready. Center:', map.getCenter()?.toJSON(), 'Zoom:', map.getZoom());
  }, []);

  const closeAllInfoWindows = () => { setSelectedBuilding(null); setSelectedParking(null); };

  const panToUser = () => {
    if (userLocation && mapRef.current) { mapRef.current.panTo(userLocation); mapRef.current.setZoom(18); }
  };

  // ── Guard states ──────────────────────────────────────────────────────────
  if (!VITE_GOOGLE_MAPS_API_KEY || VITE_GOOGLE_MAPS_API_KEY === 'your_google_maps_api_key_here') {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16 px-6 text-center rounded-xl border border-amber-200 bg-amber-50">
        <span className="text-3xl" aria-hidden>🗝️</span>
        <p className="text-sm font-semibold text-amber-800">Google Maps API key not configured</p>
        <p className="text-xs text-amber-700 max-w-sm">Set <code className="bg-amber-100 px-1 rounded">VITE_GOOGLE_MAPS_API_KEY</code> in <code className="bg-amber-100 px-1 rounded">.env</code> and restart Vite.</p>
      </div>
    );
  }
  if (loadError) {
    console.error('[GoogleCampusMap] Maps SDK load error:', loadError);
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16 px-6 text-center rounded-xl border border-red-200 bg-red-50">
        <span className="text-3xl" aria-hidden>⚠️</span>
        <p className="text-sm font-semibold text-red-700">Failed to load Google Maps</p>
        <p className="text-xs text-red-600">Check your API key and internet connection. See browser console for details.</p>
        <p className="text-xs text-red-500 font-mono break-all max-w-sm">{loadError.message}</p>
      </div>
    );
  }
  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center gap-3 py-16">
        <div className="h-7 w-7 rounded-full border-2 border-accent border-t-transparent animate-spin" />
        <span className="text-sm text-slate-400">Loading Google Maps…</span>
      </div>
    );
  }

  // ── Map ───────────────────────────────────────────────────────────────────
  return (
    <div className="relative w-full" style={{ height: 600 }}>

      {/* ── Re-route notification toast ── */}
      {rerouteNotif && (
        <div
          className="absolute z-30 left-1/2 -translate-x-1/2 top-4 pointer-events-none"
          style={{ animation: 'slideDown 0.25s ease' }}
        >
          <div className="flex items-center gap-2 px-4 py-2 rounded-full border border-accent/30 text-white text-xs font-semibold whitespace-nowrap shadow-lg"
            style={{ background: 'rgba(11,18,32,0.95)', backdropFilter: 'blur(12px)' }}>
            <div className="w-3 h-3 rounded-full border-2 border-accent border-t-transparent animate-spin flex-shrink-0" />
            {rerouteNotif}
          </div>
        </div>
      )}

      <GoogleMap
        mapContainerStyle={{ width: '100%', height: '600px' }}
        center={MAP_CENTER}
        zoom={17}
        options={MAP_OPTIONS}
        onLoad={onMapLoad}
        onClick={closeAllInfoWindows}
      >
        {/* Route polyline */}
        {directions && (
          <DirectionsRenderer directions={directions} options={DIRECTIONS_RENDER_OPTIONS} />
        )}

        {/* Building markers */}
        {buildingMarkers.map((b) => (
          <Marker
            key={b.id}
            position={toLatLng(b.position)}
            title={b.name}
            onClick={() => { setSelectedParking(null); setSelectedBuilding(b); }}
          />
        ))}

        {selectedBuilding && (
          <InfoWindow position={toLatLng(selectedBuilding.position)} onCloseClick={() => setSelectedBuilding(null)}>
            <div style={{ minWidth: 200, maxWidth: 260, fontFamily: 'Inter,sans-serif' }}>
              <p style={{ fontWeight: 700, fontSize: 14, color: '#0f172a', marginBottom: 4, borderBottom: '1px solid #e2e8f0', paddingBottom: 4 }}>{selectedBuilding.name}</p>
              <p style={{ fontSize: 12, color: '#334155', marginBottom: 4 }}>{selectedBuilding.description}</p>
              {selectedBuilding.floors     && <p style={{ fontSize: 11, color: '#64748b' }}><strong>Floors:</strong> {selectedBuilding.floors}</p>}
              {selectedBuilding.highlights && <p style={{ fontSize: 11, color: '#64748b' }}><strong>Highlights:</strong> {selectedBuilding.highlights}</p>}
            </div>
          </InfoWindow>
        )}

        {/* Parking markers */}
        {parkingZones.map((zone) => (
          <Marker
            key={zone.id}
            position={{ lat: zone.lat, lng: zone.lng }}
            title={zone.name}
            icon={parkingIcon(navZone?.id === zone.id ? '#2563eb' : parkingColor(zone))}
            onClick={() => { setSelectedBuilding(null); setSelectedParking(zone); }}
            zIndex={10}
          />
        ))}

        {selectedParking && (
          <InfoWindow
            position={{ lat: selectedParking.lat, lng: selectedParking.lng }}
            onCloseClick={() => setSelectedParking(null)}
          >
            <div style={{ minWidth: 215, maxWidth: 265, fontFamily: 'Inter,sans-serif' }}>
              {/* Name */}
              <p style={{ fontWeight: 700, fontSize: 14, color: '#0f172a', marginBottom: 6, borderBottom: '1px solid #e2e8f0', paddingBottom: 4 }}>
                {selectedParking.name}
              </p>

              {/* Status */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: parkingColor(selectedParking), flexShrink: 0, display: 'inline-block' }} />
                <span style={{ fontSize: 12, fontWeight: 600, color: parkingColor(selectedParking) }}>{parkingStatusLabel(selectedParking)}</span>
              </div>

              {/* Occupancy bar */}
              <div style={{ marginBottom: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#64748b', marginBottom: 3 }}>
                  <span>Occupancy</span>
                  <span style={{ fontWeight: 600, color: '#0f172a' }}>{selectedParking.percentage}%</span>
                </div>
                <div style={{ height: 6, borderRadius: 4, backgroundColor: '#e2e8f0', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${selectedParking.percentage}%`, backgroundColor: parkingColor(selectedParking), borderRadius: 4 }} />
                </div>
              </div>

              {/* Stats */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 4, marginBottom: 8 }}>
                {[['Capacity', selectedParking.capacity], ['Occupied', selectedParking.occupied], ['Free', selectedParking.available]].map(([label, value]) => (
                  <div key={label} style={{ textAlign: 'center', backgroundColor: '#f8fafc', borderRadius: 6, padding: '4px 2px' }}>
                    <p style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>{value}</p>
                    <p style={{ fontSize: 10, color: '#94a3b8' }}>{label}</p>
                  </div>
                ))}
              </div>

              {/* Tags */}
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 10 }}>
                <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 20, backgroundColor: '#f0f9ff', color: '#0369a1', fontWeight: 500 }}>{selectedParking.vehicleType}</span>
                <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 20, backgroundColor: '#f1f5f9', color: '#475569', fontWeight: 500 }}>{selectedParking.congestionScore} congestion</span>
              </div>

              {/* Navigate button */}
              {selectedParking.available > 0 && (
                <button
                  type="button"
                  onClick={() => navigateTo(selectedParking)}
                  disabled={!userLocation || navLoading}
                  style={{
                    width: '100%', padding: '7px 0', borderRadius: 8, border: 'none',
                    backgroundColor: navLoading ? '#93c5fd' : '#2563eb',
                    color: '#ffffff', fontSize: 12, fontWeight: 600, cursor: navLoading || !userLocation ? 'not-allowed' : 'pointer',
                    marginBottom: 6,
                  }}
                >
                  {navLoading && navZone?.id === selectedParking.id ? 'Getting route…' : '🧭 Navigate here'}
                </button>
              )}

              {/* External navigation — always visible */}
              <a
                href={googleMapsNavUrl(selectedParking.lat, selectedParking.lng, userLocation?.lat, userLocation?.lng)}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5,
                  width: '100%', padding: '7px 0', borderRadius: 8, boxSizing: 'border-box',
                  border: '1px solid #d1d5db', backgroundColor: '#f8fafc',
                  color: '#374151', fontSize: 12, fontWeight: 600, textDecoration: 'none', cursor: 'pointer',
                }}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
                </svg>
                Navigate via Google Maps
              </a>

              {!userLocation && (
                <p style={{ fontSize: 10, color: '#94a3b8', marginTop: 4, textAlign: 'center' }}>Allow location to enable in-app navigation</p>
              )}
            </div>
          </InfoWindow>
        )}

        {/* User dot */}
        {userLocation && (
          <Marker
            position={userLocation}
            title="Your location"
            zIndex={20}
            icon={{ path: 0, scale: 9, fillColor: '#3b82f6', fillOpacity: 1, strokeColor: '#ffffff', strokeWeight: 2.5 }}
          />
        )}
      </GoogleMap>

      {/* ════════════════════════════════════════════════════════
          DESKTOP overlays  (hidden on mobile via md: prefix)
          ════════════════════════════════════════════════════════ */}

      {/* DESKTOP — Route info panel top-right */}
      {(routeInfo || navLoading || navError) && (
        <div
          className="hidden md:block absolute top-4 right-4 z-10 w-[240px] rounded-xl overflow-hidden border border-white/10 shadow-2xl transition-all duration-300 ease-in-out"
          style={{ background: 'rgba(11,18,32,0.92)', backdropFilter: 'blur(12px)' }}
        >
          <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-white/10">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-1.5 h-1.5 rounded-full bg-accent flex-shrink-0" aria-hidden />
              <span className="text-xs font-semibold text-white truncate">
                {navLoading ? 'Calculating route…' : navZone ? `→ ${navZone.name}` : 'Navigation'}
              </span>
            </div>
            <button type="button" onClick={clearRoute}
              className="ml-2 flex-shrink-0 text-gray-400 hover:text-white transition-colors duration-150"
              title="Clear route" aria-label="Clear route">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <line x1="1" y1="1" x2="11" y2="11"/><line x1="11" y1="1" x2="1" y2="11"/>
              </svg>
            </button>
          </div>
          <div className="px-3.5 py-3 space-y-2.5">
            {navLoading && (
              <div className="flex items-center gap-2.5">
                <div className="w-3.5 h-3.5 rounded-full border-2 border-accent border-t-transparent animate-spin flex-shrink-0" />
                <span className="text-xs text-gray-400">Fetching directions…</span>
              </div>
            )}
            {routeInfo && !navLoading && (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <div className="text-center rounded-lg px-2 py-2" style={{ background: 'rgba(255,255,255,0.06)' }}>
                    <p className="text-base font-extrabold text-accent leading-none">{routeInfo.duration}</p>
                    <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest mt-1">ETA</p>
                  </div>
                  <div className="text-center rounded-lg px-2 py-2" style={{ background: 'rgba(255,255,255,0.06)' }}>
                    <p className="text-base font-extrabold text-white leading-none">{routeInfo.distance}</p>
                    <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest mt-1">Distance</p>
                  </div>
                </div>
                {navZone && (
                  <a href={googleMapsNavUrl(navZone.lat, navZone.lng, userLocation?.lat, userLocation?.lng)}
                    target="_blank" rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 w-full px-3 py-1.5 rounded-lg bg-accent/15 border border-accent/25 text-accent text-xs font-semibold hover:bg-accent/25 transition-colors duration-150 no-underline">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
                    </svg>
                    Open in Google Maps
                  </a>
                )}
              </div>
            )}
            {navError && !navLoading && (
              <div className="space-y-2">
                <p className="text-xs text-red-400">{navError}</p>
                {navFallbackUrl && (
                  <a href={navFallbackUrl} target="_blank" rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 w-full px-3 py-1.5 rounded-lg bg-accent hover:bg-accent/90 text-bg text-xs font-bold transition-colors duration-150 no-underline">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
                    </svg>
                    Open in Google Maps ↗
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* DESKTOP — Legend top-left */}
      <div className="hidden md:flex absolute top-4 left-4 z-10 flex-col gap-1.5 rounded-xl px-3 py-2.5 border border-white/10"
        style={{ background: 'rgba(11,18,32,0.88)', backdropFilter: 'blur(10px)', boxShadow: '0 4px 16px rgba(0,0,0,0.35)' }}>
        <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest mb-0.5">Parking</p>
        {[['#16a34a', 'Available (< 60%)'], ['#f59e0b', 'Busy (60–90%)'], ['#dc2626', 'Full (≥ 90%)']].map(([color, label]) => (
          <div key={label} className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: color }} aria-hidden />
            <span className="text-[11px] text-gray-300">{label}</span>
          </div>
        ))}
        {parkingLoading && <p className="text-[10px] text-gray-500 mt-0.5">Fetching data…</p>}
        {parkingError   && <p className="text-[10px] text-red-400 mt-0.5">Backend offline</p>}
        {!parkingLoading && !parkingError && parkingZones.length > 0 && (
          <p className="text-[10px] text-gray-500 mt-0.5">
            {parkingZones.filter(z => z.percentage < 60).length}/{parkingZones.length} zones free · auto-refreshes
          </p>
        )}
        {navZone && <p className="text-[10px] text-accent font-semibold mt-0.5">↺ Live re-routing active</p>}
      </div>

      {/* DESKTOP — Bottom-right controls */}
      <div className="hidden md:flex absolute bottom-4 right-4 flex-col gap-2 z-10">
        {userLocation && !directions && (
          <button type="button" onClick={navigateToNearest} disabled={nearestLoading}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold text-bg bg-accent hover:opacity-90 disabled:opacity-60 transition-all duration-150 shadow-lg">
            {nearestLoading
              ? <><div className="h-3.5 w-3.5 rounded-full border-2 border-bg border-t-transparent animate-spin" />Finding…</>
              : <>🅿 Nearest spot</>}
          </button>
        )}
        {directions && (
          <button type="button" onClick={clearRoute}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-red-400 border border-red-500/25 hover:bg-red-500/10 transition-all duration-150"
            style={{ background: 'rgba(11,18,32,0.88)', backdropFilter: 'blur(10px)' }}>
            <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <line x1="1" y1="1" x2="11" y2="11"/><line x1="11" y1="1" x2="1" y2="11"/>
            </svg>
            Clear route
          </button>
        )}
        {userLocation && (
          <button type="button" onClick={panToUser}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-300 border border-white/10 hover:text-white hover:bg-white/8 transition-all duration-150"
            style={{ background: 'rgba(11,18,32,0.88)', backdropFilter: 'blur(10px)' }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <circle cx="12" cy="12" r="3"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="2" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="22" y2="12"/>
            </svg>
            My location
          </button>
        )}
        {locating && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-gray-400 border border-white/10"
            style={{ background: 'rgba(11,18,32,0.88)', backdropFilter: 'blur(10px)' }}>
            <div className="h-3.5 w-3.5 rounded-full border-2 border-accent border-t-transparent animate-spin" />
            Locating…
          </div>
        )}
        {locationError && !userLocation && (
          <div className="px-3 py-2 rounded-lg text-xs text-amber-400 border border-amber-500/25 max-w-[200px]"
            style={{ background: 'rgba(11,18,32,0.88)', backdropFilter: 'blur(10px)' }}>
            {locationError}
          </div>
        )}
      </div>

      {/* ════════════════════════════════════════════════════════
          MOBILE overlays  (visible below md, hidden on desktop)
          ════════════════════════════════════════════════════════ */}

      {/* MOBILE — FAB controls: top-right icon buttons */}
      <div className="md:hidden absolute top-3 right-3 z-10 flex flex-col gap-2">
        {/* My location FAB */}
        {userLocation && (
          <button type="button" onClick={panToUser} aria-label="Center on my location"
            className="w-9 h-9 flex items-center justify-center rounded-full border border-white/15 shadow-lg transition-all duration-150 hover:bg-white/15"
            style={{ background: 'rgba(11,18,32,0.90)', backdropFilter: 'blur(10px)' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#62D84E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <circle cx="12" cy="12" r="3"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="2" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="22" y2="12"/>
            </svg>
          </button>
        )}
        {/* Legend toggle FAB */}
        {!(routeInfo || navLoading || navError) && (
          <button type="button" onClick={() => setLegendOpen(o => !o)} aria-label="Toggle parking legend"
            className={`w-9 h-9 flex items-center justify-center rounded-full border shadow-lg transition-all duration-150 ${legendOpen ? 'border-accent/40 bg-accent/15' : 'border-white/15 hover:bg-white/15'}`}
            style={legendOpen ? {} : { background: 'rgba(11,18,32,0.90)', backdropFilter: 'blur(10px)' }}>
            <span className="text-xs font-black text-accent leading-none">P</span>
          </button>
        )}
        {locating && (
          <div className="w-9 h-9 flex items-center justify-center rounded-full border border-white/15"
            style={{ background: 'rgba(11,18,32,0.90)', backdropFilter: 'blur(10px)' }}>
            <div className="h-3.5 w-3.5 rounded-full border-2 border-accent border-t-transparent animate-spin" />
          </div>
        )}
      </div>

      {/* MOBILE — Legend bottom sheet (shown when legendOpen, hidden when route active) */}
      {!(routeInfo || navLoading || navError) && (
        <div
          className={`md:hidden absolute left-3 right-3 z-10 rounded-xl border border-white/10 overflow-hidden transition-all duration-300 ease-in-out ${legendOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
          style={{
            bottom: legendOpen ? '4px' : '-8px',
            background: 'rgba(11,18,32,0.95)',
            backdropFilter: 'blur(14px)',
            boxShadow: '0 -4px 24px rgba(0,0,0,0.4)',
            transform: legendOpen ? 'translateY(0)' : 'translateY(12px)',
          }}
        >
          {/* Sheet handle + header */}
          <button type="button" onClick={() => setLegendOpen(false)}
            className="w-full flex items-center justify-between px-4 py-3 border-b border-white/8">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white">Parking Legend</span>
              {navZone && <span className="text-[9px] text-accent font-semibold bg-accent/12 px-1.5 py-0.5 rounded-full">↺ Re-routing</span>}
            </div>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400" aria-hidden>
              <polyline points="18 15 12 9 6 15"/>
            </svg>
          </button>
          {/* Legend items */}
          <div className="px-4 py-3 grid grid-cols-3 gap-x-4 gap-y-2">
            {[['#16a34a', 'Available', '< 60%'], ['#f59e0b', 'Busy', '60–90%'], ['#dc2626', 'Full', '≥ 90%']].map(([color, label, range]) => (
              <div key={label} className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: color }} aria-hidden />
                <div>
                  <p className="text-[11px] text-gray-200 font-medium leading-none">{label}</p>
                  <p className="text-[9px] text-gray-500 leading-none mt-0.5">{range}</p>
                </div>
              </div>
            ))}
          </div>
          {/* Status line */}
          <div className="px-4 pb-3 flex items-center justify-between">
            {parkingLoading && <p className="text-[10px] text-gray-500">Fetching parking data…</p>}
            {parkingError   && <p className="text-[10px] text-red-400">Backend offline</p>}
            {!parkingLoading && !parkingError && parkingZones.length > 0 && (
              <p className="text-[10px] text-gray-500">
                {parkingZones.filter(z => z.percentage < 60).length}/{parkingZones.length} zones free · auto-refreshes
              </p>
            )}
            {!parkingLoading && !parkingError && parkingZones.length === 0 && (
              <p className="text-[10px] text-gray-600">No live data</p>
            )}
            {/* Nearest spot button in legend sheet */}
            {userLocation && !directions && (
              <button type="button" onClick={() => { setLegendOpen(false); navigateToNearest(); }}
                disabled={nearestLoading}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-accent text-bg text-[10px] font-bold hover:opacity-90 disabled:opacity-60 transition-all duration-150">
                {nearestLoading ? 'Finding…' : '🅿 Nearest'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* MOBILE — Route info bottom card */}
      {(routeInfo || navLoading || navError) && (
        <div
          className="md:hidden absolute left-3 right-3 bottom-1 z-20 rounded-xl border border-white/10 overflow-hidden transition-all duration-300 ease-in-out"
          style={{ background: 'rgba(11,18,32,0.95)', backdropFilter: 'blur(14px)', boxShadow: '0 -4px 24px rgba(0,0,0,0.4)' }}
        >
          {/* Header row */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/8">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-1.5 h-1.5 rounded-full bg-accent flex-shrink-0" aria-hidden />
              <span className="text-sm font-semibold text-white truncate">
                {navLoading ? 'Calculating route…' : navZone ? `→ ${navZone.name}` : 'Navigation'}
              </span>
            </div>
            <button type="button" onClick={clearRoute}
              className="ml-2 flex-shrink-0 text-gray-400 hover:text-white transition-colors duration-150 p-1"
              title="Clear route" aria-label="Clear route">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <line x1="1" y1="1" x2="11" y2="11"/><line x1="11" y1="1" x2="1" y2="11"/>
              </svg>
            </button>
          </div>

          {/* Loading state */}
          {navLoading && (
            <div className="flex items-center gap-3 px-4 py-3">
              <div className="w-4 h-4 rounded-full border-2 border-accent border-t-transparent animate-spin flex-shrink-0" />
              <span className="text-sm text-gray-400">Fetching directions…</span>
            </div>
          )}

          {/* Route info — horizontal layout for mobile */}
          {routeInfo && !navLoading && (
            <div className="px-4 py-3 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center gap-3 rounded-xl px-3 py-2.5" style={{ background: 'rgba(255,255,255,0.06)' }}>
                  <div>
                    <p className="text-xl font-extrabold text-accent leading-none">{routeInfo.duration}</p>
                    <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest mt-1">ETA</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-xl px-3 py-2.5" style={{ background: 'rgba(255,255,255,0.06)' }}>
                  <div>
                    <p className="text-xl font-extrabold text-white leading-none">{routeInfo.distance}</p>
                    <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest mt-1">Distance</p>
                  </div>
                </div>
              </div>
              {navZone && (
                <a href={googleMapsNavUrl(navZone.lat, navZone.lng, userLocation?.lat, userLocation?.lng)}
                  target="_blank" rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl bg-accent/15 border border-accent/25 text-accent text-sm font-semibold hover:bg-accent/25 active:scale-[0.98] transition-all duration-150 no-underline">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
                  </svg>
                  Open in Google Maps
                </a>
              )}
            </div>
          )}

          {/* Error state */}
          {navError && !navLoading && (
            <div className="px-4 py-3 space-y-3">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-red-400 flex-shrink-0" aria-hidden />
                <p className="text-sm text-red-400">{navError}</p>
              </div>
              {navFallbackUrl && (
                <a href={navFallbackUrl} target="_blank" rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl bg-accent hover:opacity-90 active:scale-[0.98] text-bg text-sm font-bold transition-all duration-150 no-underline">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
                  </svg>
                  Open in Google Maps ↗
                </a>
              )}
            </div>
          )}
        </div>
      )}

      {/* CSS keyframes */}
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes slideDown { from { opacity: 0; transform: translateX(-50%) translateY(-8px); } to { opacity: 1; transform: translateX(-50%) translateY(0); } }
      `}</style>
    </div>
  );
}
