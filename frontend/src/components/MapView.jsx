import React, { useEffect } from 'react';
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

// Custom icon for centroid
const centroidIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

function FitBounds({ geojson }) {
  const map = useMap();
  
  useEffect(() => {
    if (geojson) {
      try {
        // Create a GeoJSON layer to get bounds
        const geoLayer = L.geoJSON(geojson);
        const bounds = geoLayer.getBounds();
        if (bounds.isValid()) {
          map.fitBounds(bounds, { padding: [30, 30] });
        }
      } catch (e) {
        console.error('Error fitting bounds:', e);
      }
    }
  }, [geojson, map]);
  
  return null;
}

// Convert GeoJSON coordinates to Leaflet format [lat, lng]
const convertCoords = (coords) => {
  return coords.map(coord => [coord[1], coord[0]]);
};

// Render polygons from GeoJSON (supports Polygon and MultiPolygon)
const GeoJSONPolygons = ({ geojson }) => {
  if (!geojson) return null;

  const polygonStyle = {
    color: '#0ea5e9',
    fillColor: '#0ea5e9',
    fillOpacity: 0.15,
    weight: 2
  };

  if (geojson.type === 'Polygon') {
    // Single polygon - can have holes
    const positions = geojson.coordinates.map(ring => convertCoords(ring));
    return <Polygon positions={positions} pathOptions={polygonStyle} />;
  }

  if (geojson.type === 'MultiPolygon') {
    // Multiple polygons
    return (
      <>
        {geojson.coordinates.map((polygon, idx) => {
          const positions = polygon.map(ring => convertCoords(ring));
          return <Polygon key={idx} positions={positions} pathOptions={polygonStyle} />;
        })}
      </>
    );
  }

  return null;
};

const MapView = ({ geojson, centroid }) => {
  const defaultCenter = [55.7558, 37.6173];
  const defaultZoom = 5;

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
        
        {geojson && (
          <>
            <GeoJSONPolygons geojson={geojson} />
            <FitBounds geojson={geojson} />
          </>
        )}
        
        {centroid && (
          <Marker position={[centroid.lat, centroid.lng]} icon={centroidIcon}>
            <Popup>
              <div className="text-center">
                <strong className="text-blue-600">Центроид (географический центр)</strong>
                <br />
                Широта: {centroid.lat.toFixed(6)}
                <br />
                Долгота: {centroid.lng.toFixed(6)}
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
};

export default MapView;
