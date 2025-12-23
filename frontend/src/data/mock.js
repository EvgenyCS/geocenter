// Mock data for geographic center calculation demo

export const mockCities = [
  {
    name: "Москва",
    displayName: "Москва, Россия",
    bounds: {
      type: "Polygon",
      coordinates: [[
        [37.290, 55.490],
        [37.290, 55.920],
        [37.960, 55.920],
        [37.960, 55.490],
        [37.290, 55.490]
      ]]
    },
    center: [37.6173, 55.7558]
  },
  {
    name: "Санкт-Петербург",
    displayName: "Санкт-Петербург, Россия",
    bounds: {
      type: "Polygon",
      coordinates: [[
        [29.850, 59.750],
        [29.850, 60.100],
        [30.550, 60.100],
        [30.550, 59.750],
        [29.850, 59.750]
      ]]
    },
    center: [30.3351, 59.9343]
  },
  {
    name: "Казань",
    displayName: "Казань, Республика Татарстан, Россия",
    bounds: {
      type: "Polygon",
      coordinates: [[
        [48.900, 55.700],
        [48.900, 55.900],
        [49.350, 55.900],
        [49.350, 55.700],
        [48.900, 55.700]
      ]]
    },
    center: [49.1221, 55.7887]
  }
];

export const mockSearchResults = [
  { place_id: 1, display_name: "Москва, Россия", lat: 55.7558, lon: 37.6173 },
  { place_id: 2, display_name: "Санкт-Петербург, Россия", lat: 59.9343, lon: 30.3351 },
  { place_id: 3, display_name: "Казань, Республика Татарстан, Россия", lat: 55.7887, lon: 49.1221 }
];

// Simulate API delay
export const simulateDelay = (ms = 800) => new Promise(resolve => setTimeout(resolve, ms));
