import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Polygon, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Custom icons
const centroidIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const centerOfMassIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

function FitBounds({ bounds }) {
  const map = useMap();
  
  useEffect(() => {
    if (bounds && bounds.length > 0) {
      const latLngs = bounds.map(coord => [coord[1], coord[0]]);
      map.fitBounds(latLngs, { padding: [50, 50] });
    }
  }, [bounds, map]);
  
  return null;
}

const MapView = ({ polygon, centroid, centerOfMass }) => {
  const defaultCenter = [55.7558, 37.6173];
  const defaultZoom = 5;

  // Convert polygon coordinates from [lng, lat] to [lat, lng] for Leaflet
  const polygonPositions = polygon
    ? polygon.coordinates[0].map(coord => [coord[1], coord[0]])
    : null;

  return (
    <div className="w-full h-full rounded-xl overflow-hidden shadow-lg border border-slate-200">
      <MapContainer
        center={defaultCenter}
        zoom={defaultZoom}
        className="w-full h-full"
        style={{ minHeight: '500px' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {polygonPositions && (
          <>
            <Polygon
              positions={polygonPositions}
              pathOptions={{
                color: '#3b82f6',
                fillColor: '#3b82f6',
                fillOpacity: 0.2,
                weight: 2
              }}
            />
            <FitBounds bounds={polygon.coordinates[0]} />
          </>
        )}
        
        {centroid && (
          <Marker position={[centroid.lat, centroid.lng]} icon={centroidIcon}>
            <Popup>
              <div className="text-center">
                <strong className="text-blue-600">Центроид (геометрический центр)</strong>
                <br />
                Широта: {centroid.lat.toFixed(6)}
                <br />
                Долгота: {centroid.lng.toFixed(6)}
              </div>
            </Popup>
          </Marker>
        )}
        
        {centerOfMass && (
          <Marker position={[centerOfMass.lat, centerOfMass.lng]} icon={centerOfMassIcon}>
            <Popup>
              <div className="text-center">
                <strong className="text-red-600">Центр масс</strong>
                <br />
                Широта: {centerOfMass.lat.toFixed(6)}
                <br />
                Долгота: {centerOfMass.lng.toFixed(6)}
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
};

export default MapView;
