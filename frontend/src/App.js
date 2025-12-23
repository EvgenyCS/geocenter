import React, { useState } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { MapPin, Globe, Compass } from "lucide-react";
import * as turf from "@turf/turf";
import SearchInput from "./components/SearchInput";
import MapView from "./components/MapView";
import ResultsPanel from "./components/ResultsPanel";
import AlgorithmInfo from "./components/AlgorithmInfo";
import { mockCities, simulateDelay } from "./data/mock";

// Calculate geometric center (center of bounding box)
const calculateGeometricCenter = (geojson) => {
  try {
    let minLat = Infinity, maxLat = -Infinity;
    let minLng = Infinity, maxLng = -Infinity;
    
    // Recursively process all coordinates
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
    
    // Geometric center = center of bounding box
    return {
      lat: (minLat + maxLat) / 2,
      lng: (minLng + maxLng) / 2
    };
  } catch (e) {
    console.error('Error calculating geometric center:', e);
    return null;
  }
};

const HomePage = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [geojson, setGeojson] = useState(null);
  const [centroid, setCentroid] = useState(null);
  const [cityName, setCityName] = useState("");
  const [error, setError] = useState(null);

  const handleSearch = async (query) => {
    setIsLoading(true);
    setError(null);
    
    try {
      await simulateDelay(800);
      
      // Find city in mock data
      const city = mockCities.find(c => 
        c.name.toLowerCase().includes(query.toLowerCase()) ||
        c.displayName.toLowerCase().includes(query.toLowerCase())
      );
      
      if (city) {
        setGeojson(city.geojson);
        setCityName(city.displayName);
        
        // Calculate geometric center
        const centerResult = calculateGeometricCenter(city.geojson);
        setCentroid(centerResult);
      } else {
        setError("Населённый пункт не найден. Попробуйте: Москва, Санкт-Петербург или Казань");
        setGeojson(null);
        setCentroid(null);
        setCityName("");
      }
    } catch (err) {
      setError("Произошла ошибка при поиске. Попробуйте ещё раз.");
      console.error(err);
    } finally {
      setIsLoading(false);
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
            Введите название города, и мы рассчитаем его географический 
            центр (центроид) и покажем реальные границы на карте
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
          
          {/* Demo notice */}
          <p className="mt-4 text-sm text-slate-500">
            <span className="bg-amber-100 text-amber-700 px-2 py-1 rounded">Demo</span>
            {" "}Доступные города: Москва, Санкт-Петербург, Казань
          </p>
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
              Расчёт географического центра на основе OpenStreetMap и Turf.js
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
