import React, { useState } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { MapPin, Globe, Compass } from "lucide-react";
import SearchInput from "./components/SearchInput";
import MapView from "./components/MapView";
import ResultsPanel from "./components/ResultsPanel";
import AlgorithmInfo from "./components/AlgorithmInfo";

/**
 * Вычисление центроида полигона по формуле Гаусса (Shoelace formula)
 */
const calculatePolygonCentroid = (coordinates) => {
  let totalArea = 0;
  let centroidX = 0;
  let centroidY = 0;
  
  const n = coordinates.length;
  
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = coordinates[i];
    const [x1, y1] = coordinates[i + 1];
    
    const crossProduct = x0 * y1 - x1 * y0;
    totalArea += crossProduct;
    centroidX += (x0 + x1) * crossProduct;
    centroidY += (y0 + y1) * crossProduct;
  }
  
  totalArea /= 2;
  if (Math.abs(totalArea) < 1e-10) return null;
  
  centroidX /= (6 * totalArea);
  centroidY /= (6 * totalArea);
  
  return { lng: centroidX, lat: centroidY, area: Math.abs(totalArea) };
};

/**
 * Вычисление центроида для сложных геометрий (MultiPolygon)
 */
const calculateGeometricCenter = (geojson) => {
  try {
    const polygonCentroids = [];
    
    const extractPolygons = (coords, type) => {
      if (type === 'Polygon') {
        const outerRing = coords[0];
        const centroid = calculatePolygonCentroid(outerRing);
        if (centroid && centroid.area > 0) {
          polygonCentroids.push(centroid);
        }
      } else if (type === 'MultiPolygon') {
        coords.forEach(polygon => {
          const outerRing = polygon[0];
          const centroid = calculatePolygonCentroid(outerRing);
          if (centroid && centroid.area > 0) {
            polygonCentroids.push(centroid);
          }
        });
      }
    };
    
    extractPolygons(geojson.coordinates, geojson.type);
    
    if (polygonCentroids.length === 0) return null;
    
    // Взвешенный центроид по площади
    let totalArea = 0;
    let weightedLat = 0;
    let weightedLng = 0;
    
    polygonCentroids.forEach(c => {
      totalArea += c.area;
      weightedLat += c.lat * c.area;
      weightedLng += c.lng * c.area;
    });
    
    return {
      lat: weightedLat / totalArea,
      lng: weightedLng / totalArea
    };
  } catch (e) {
    console.error('Error calculating centroid:', e);
    return null;
  }
};

/**
 * Получить выборку точек для визуализации
 */
const getKeyPoints = (geojson, maxPoints = 16) => {
  const points = [];
  
  const extractPoints = (coords) => {
    coords.forEach(coord => {
      if (Array.isArray(coord[0])) {
        extractPoints(coord);
      } else {
        points.push({ lng: coord[0], lat: coord[1] });
      }
    });
  };
  
  extractPoints(geojson.coordinates);
  
  if (points.length <= maxPoints) return points;
  
  const step = Math.floor(points.length / maxPoints);
  const selected = [];
  for (let i = 0; i < points.length; i += step) {
    selected.push(points[i]);
    if (selected.length >= maxPoints) break;
  }
  return selected;
};

/**
 * Поиск населённого пункта через Nominatim API
 */
const searchPlace = async (query) => {
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&polygon_geojson=1&limit=5`;
  
  const response = await fetch(url, {
    headers: {
      'Accept': 'application/json',
      'User-Agent': 'GeoCenter App (educational project)'
    }
  });
  
  if (!response.ok) {
    throw new Error('Ошибка при поиске');
  }
  
  return response.json();
};

const HomePage = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [geojson, setGeojson] = useState(null);
  const [centroid, setCentroid] = useState(null);
  const [keyPoints, setKeyPoints] = useState([]);
  const [cityName, setCityName] = useState("");
  const [error, setError] = useState(null);
  const [searchResults, setSearchResults] = useState([]);

  const handleSearch = async (query) => {
    setIsLoading(true);
    setError(null);
    setSearchResults([]);
    
    try {
      const results = await searchPlace(query);
      
      if (results.length === 0) {
        setError("Населённый пункт не найден. Попробуйте другой запрос.");
        setGeojson(null);
        setCentroid(null);
        setKeyPoints([]);
        setCityName("");
        return;
      }
      
      // Находим результат с полигоном
      const placeWithPolygon = results.find(r => 
        r.geojson && (r.geojson.type === 'Polygon' || r.geojson.type === 'MultiPolygon')
      );
      
      if (!placeWithPolygon) {
        // Если нет полигона, показываем список результатов для выбора
        setSearchResults(results);
        setError("Границы не найдены. Попробуйте выбрать из списка или уточнить запрос.");
        setGeojson(null);
        setCentroid(null);
        setKeyPoints([]);
        setCityName("");
        return;
      }
      
      // Устанавливаем данные
      setGeojson(placeWithPolygon.geojson);
      setCityName(placeWithPolygon.display_name);
      
      // Вычисляем центроид
      const centerResult = calculateGeometricCenter(placeWithPolygon.geojson);
      setCentroid(centerResult);
      
      // Получаем точки для визуализации
      const points = getKeyPoints(placeWithPolygon.geojson, 16);
      setKeyPoints(points);
      
    } catch (err) {
      console.error('Search error:', err);
      setError("Произошла ошибка при поиске. Проверьте соединение и попробуйте ещё раз.");
      setGeojson(null);
      setCentroid(null);
      setKeyPoints([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectResult = async (result) => {
    if (result.geojson && (result.geojson.type === 'Polygon' || result.geojson.type === 'MultiPolygon')) {
      setGeojson(result.geojson);
      setCityName(result.display_name);
      setCentroid(calculateGeometricCenter(result.geojson));
      setKeyPoints(getKeyPoints(result.geojson, 16));
      setSearchResults([]);
      setError(null);
    } else {
      setError("У выбранного объекта нет границ полигона.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50 to-slate-100">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-sky-100 rounded-lg">
              <Globe className="h-6 w-6 text-sky-600" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800">
                ГеоЦентр
              </h1>
              <p className="text-sm text-slate-500">
                Алгоритм нахождения географического центра
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-sky-100 text-sky-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
            <Compass className="h-4 w-4" />
            Точный расчёт географического центра
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
            Найдите центр любого
            <span className="text-sky-600"> населённого пункта</span>
          </h2>
          <p className="text-lg text-slate-600 mb-8 max-w-2xl mx-auto">
            Введите название любого города или посёлка мира, и мы рассчитаем 
            его геометрический центр (центроид)
          </p>
          
          {/* Search */}
          <div className="max-w-2xl mx-auto">
            <SearchInput onSearch={handleSearch} isLoading={isLoading} />
          </div>
          
          {/* Error message */}
          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 max-w-2xl mx-auto">
              {error}
            </div>
          )}
          
          {/* Search results for selection */}
          {searchResults.length > 0 && (
            <div className="mt-4 max-w-2xl mx-auto bg-white rounded-lg shadow-lg border border-slate-200 overflow-hidden">
              <div className="p-3 bg-slate-50 border-b border-slate-200">
                <span className="text-sm font-medium text-slate-600">Выберите из найденных:</span>
              </div>
              <ul className="divide-y divide-slate-100">
                {searchResults.map((result, idx) => (
                  <li 
                    key={idx}
                    onClick={() => handleSelectResult(result)}
                    className="p-3 hover:bg-slate-50 cursor-pointer flex items-start gap-3 transition-colors"
                  >
                    <MapPin className="h-5 w-5 text-sky-500 mt-0.5 flex-shrink-0" />
                    <div className="text-left">
                      <p className="text-sm text-slate-700">{result.display_name}</p>
                      <p className="text-xs text-slate-500 mt-1">
                        {result.type} • {result.geojson ? (result.geojson.type === 'Polygon' || result.geojson.type === 'MultiPolygon' ? '✓ есть границы' : 'только точка') : 'нет границ'}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* Main Content */}
      <section className="px-4 sm:px-6 lg:px-8 pb-16">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Map */}
            <div className="lg:col-span-2 h-[500px] lg:h-[600px]">
              <MapView 
                geojson={geojson}
                centroid={centroid}
                keyPoints={keyPoints}
              />
            </div>
            
            {/* Sidebar */}
            <div className="space-y-6">
              <ResultsPanel 
                cityName={cityName}
                centroid={centroid}
                isLoading={isLoading}
              />
              <AlgorithmInfo />
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-slate-600">
              <MapPin className="h-5 w-5" />
              <span className="font-medium">ГеоЦентр</span>
            </div>
            <p className="text-sm text-slate-500">
              Данные границ © OpenStreetMap contributors
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
