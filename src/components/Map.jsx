import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const BANGALORE_CENTER = [12.9716, 77.5946];
const BANGALORE_BOUNDS = [
  [12.75, 77.35],
  [13.15, 77.85],
];

const createCustomIcon = (color) => {
  return L.icon({
    iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-${color}.png`,
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
  });
};

const getMarkerColor = (status) => {
  const colors = {
    reported: 'red',
    in_progress: 'orange',
    resolved: 'green',
  };
  return colors[status] || 'blue';
};

function MapClickHandler({ isSelecting, onLocationSelect }) {
  useMapEvents({
    click(e) {
      if (!isSelecting || !onLocationSelect) return;
      const { lat, lng } = e.latlng;
      const insideBangalore =
        lat >= BANGALORE_BOUNDS[0][0] &&
        lat <= BANGALORE_BOUNDS[1][0] &&
        lng >= BANGALORE_BOUNDS[0][1] &&
        lng <= BANGALORE_BOUNDS[1][1];
      if (insideBangalore) {
        onLocationSelect({ latitude: lat, longitude: lng });
      } else {
        alert('Please choose a location within Bangalore city limits.');
      }
    },
  });
  return null;
}

function MapContent({ issues, onLocationSelect, markerPosition, isSelecting, onNavigate }) {
  const map = useMap();

  useEffect(() => {
    if (markerPosition && isSelecting) {
      map.panTo([markerPosition.latitude, markerPosition.longitude]);
    }
  }, [markerPosition, isSelecting, map]);

  return (
    <>
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; OpenStreetMap'
      />

      {/* METRO LINES REMOVED */}

      {issues.map((issue) =>
        issue.location ? (
          <Marker
            key={issue.id}
            position={[issue.location.latitude, issue.location.longitude]}
            icon={createCustomIcon(getMarkerColor(issue.status))}
          >
            <Popup>
              <div className="w-56">
                <h3 className="font-bold text-gray-800 capitalize">{issue.category}</h3>
                <p className="text-sm text-gray-600 mt-1">{issue.description}</p>
                <p className="text-xs text-gray-500 mt-1">📍 {issue.location_name || 'Bangalore'}</p>
                <div className="mt-2 flex justify-between items-center">
                  <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded capitalize">{issue.status}</span>
                  <span className="text-sm font-bold text-orange-600">👍 {issue.upvotes || 0}</span>
                </div>
                <button
                  onClick={() => onNavigate(`/issue/${issue.id}`)}
                  className="mt-2 w-full bg-blue-500 hover:bg-blue-600 text-white py-1 rounded text-sm"
                >
                  View Issue
                </button>
              </div>
            </Popup>
          </Marker>
        ) : null
      )}

      {markerPosition && isSelecting && (
        <Marker position={[markerPosition.latitude, markerPosition.longitude]}>
          <Popup>Selected Location</Popup>
        </Marker>
      )}

      <MapClickHandler isSelecting={isSelecting} onLocationSelect={onLocationSelect} />
    </>
  );
}

export default function Map({ issues = [], onLocationSelect, markerPosition, isSelecting = false, onNavigate }) {
  return (
    <div className="w-full h-full relative">
      <MapContainer
        center={markerPosition ? [markerPosition.latitude, markerPosition.longitude] : BANGALORE_CENTER}
        zoom={12}
        zoomDelta={0.5}
        zoomSnap={0.5}
        wheelDebounceTime={80}
        wheelPxPerZoomLevel={120}
        scrollWheelZoom={true}
        className="w-full h-full"
        style={{ minHeight: '400px', cursor: isSelecting ? 'crosshair' : 'grab' }}
      >
        <MapContent
          issues={issues}
          onLocationSelect={onLocationSelect}
          markerPosition={markerPosition}
          isSelecting={isSelecting}
          onNavigate={onNavigate}
        />
      </MapContainer>

      <div className="absolute bottom-4 left-4 bg-white p-4 rounded-lg shadow-lg z-10 text-sm">
        <div className="text-xs text-gray-600">🔴 Reported | 🟠 In Progress | 🟢 Resolved</div>
      </div>

      {isSelecting && (
        <div className="absolute top-4 left-4 bg-blue-500 text-white px-4 py-2 rounded-lg shadow-lg z-10 text-sm font-medium">
          📍 Click on map to select location
        </div>
      )}
    </div>
  );
}