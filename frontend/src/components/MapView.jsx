import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Polygon, Marker, Popup, Polyline, Rectangle, useMap } from 'react-leaflet';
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
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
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

// Get bounding box from GeoJSON
const getBoundingBox = (geojson) => {
  if (!geojson) return null;
  
  let minLat = Infinity, maxLat = -Infinity;
  let minLng = Infinity, maxLng = -Infinity;
  
  const processCoords = (coords) => {
    coords.forEach(coord => {
      if (Array.isArray(coord[0])) {
        processCoords(coord);
      } else {
        const [lng, lat] = coord;
        minLat = Math.min(minLat, lat);
        maxLat = Math.max(maxLat, lat);
        minLng = Math.min(minLng, lng);
        maxLng = Math.max(maxLng, lng);
      }
    });
  };
  
  processCoords(geojson.coordinates);
  
  return {
    minLat, maxLat, minLng, maxLng,
    bounds: [[minLat, minLng], [maxLat, maxLng]]
  };
};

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
    const positions = geojson.coordinates.map(ring => convertCoords(ring));
    return <Polygon positions={positions} pathOptions={polygonStyle} />;
  }

  if (geojson.type === 'MultiPolygon') {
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

// Visualization lines showing how centroid divides the area
const CentroidVisualization = ({ centroid, bbox }) => {
  if (!centroid || !bbox) return null;
  
  const { minLat, maxLat, minLng, maxLng } = bbox;
  
  // Horizontal line through centroid (from west to east boundary)
  const horizontalLine = [
    [centroid.lat, minLng],
    [centroid.lat, maxLng]
  ];
  
  // Vertical line through centroid (from south to north boundary)
  const verticalLine = [
    [minLat, centroid.lng],
    [maxLat, centroid.lng]
  ];
  
  const lineStyle = {
    color: '#dc2626',
    weight: 2,
    dashArray: '8, 8',
    opacity: 0.8
  };
  
  const bboxStyle = {
    color: '#f97316',
    weight: 1,
    fillOpacity: 0,
    dashArray: '4, 4'
  };

  return (
    <>
      {/* Bounding box */}
      <Rectangle 
        bounds={bbox.bounds} 
        pathOptions={bboxStyle}
      />
      
      {/* Cross lines through centroid */}
      <Polyline positions={horizontalLine} pathOptions={lineStyle} />
      <Polyline positions={verticalLine} pathOptions={lineStyle} />
    </>
  );
};

const MapView = ({ geojson, centroid }) => {
  const defaultCenter = [55.7558, 37.6173];
  const defaultZoom = 5;
  
  const bbox = geojson ? getBoundingBox(geojson) : null;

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
        
        {/* Visualization: bounding box and cross lines */}
        <CentroidVisualization centroid={centroid} bbox={bbox} />
        
        {centroid && (
          <Marker position={[centroid.lat, centroid.lng]} icon={centroidIcon}>
            <Popup>
              <div className="text-center">
                <strong className="text-red-600">Геометрический центр</strong>
                <br />
                Широта: {centroid.lat.toFixed(6)}
                <br />
                Долгота: {centroid.lng.toFixed(6)}
                <br />
                <span className="text-xs text-slate-500 mt-1 block">
                  Центр ограничивающего прямоугольника
                </span>
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>
      
      {/* Legend */}
      {centroid && (
        <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-sm rounded-lg shadow-lg p-3 z-[1000] text-xs">
          <div className="font-semibold text-slate-700 mb-2">Легенда</div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <div className="w-4 h-0.5 bg-sky-500"></div>
              <span className="text-slate-600">Границы территории</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-0.5 border-t-2 border-dashed border-orange-500"></div>
              <span className="text-slate-600">Ограничивающий прямоугольник</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-0.5 border-t-2 border-dashed border-red-600"></div>
              <span className="text-slate-600">Оси через центроид</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <span className="text-slate-600">Геометрический центр</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MapView;
