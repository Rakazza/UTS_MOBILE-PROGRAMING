export const OPENWEATHER_API_KEY = process.env.EXPO_PUBLIC_OPENWEATHER_API_KEY;
export const OPENWEATHER_BASE_URL = 'https://api.openweathermap.org/data/2.5';

export const DEFAULT_ACTIVITIES = [
  {
    id: 'lari_pagi',
    name: 'Lari Pagi',
    icon: '🏃',
    category: 'olahraga',
    maxRain: 0,
    maxWindSpeed: 20,
    minTemp: 18,
    maxTemp: 33,
    allowedConditions: ['Clear', 'Clouds'],
  },
  {
    id: 'bersepeda',
    name: 'Bersepeda',
    icon: '🚴',
    category: 'olahraga',
    maxRain: 0,
    maxWindSpeed: 25,
    minTemp: 15,
    maxTemp: 35,
    allowedConditions: ['Clear', 'Clouds'],
  },
  {
    id: 'jualan_pasar',
    name: 'Jualan di Pasar',
    icon: '🛵',
    category: 'kerja',
    maxRain: 5,
    maxWindSpeed: 40,
    minTemp: 10,
    maxTemp: 38,
    allowedConditions: ['Clear', 'Clouds', 'Drizzle'],
  },
  {
    id: 'foto_outdoor',
    name: 'Foto Outdoor',
    icon: '📸',
    category: 'hobi',
    maxRain: 0,
    maxWindSpeed: 15,
    minTemp: 10,
    maxTemp: 35,
    allowedConditions: ['Clear'],
  },
  {
    id: 'futsal',
    name: 'Main Futsal',
    icon: '⚽',
    category: 'olahraga',
    maxRain: 2,
    maxWindSpeed: 30,
    minTemp: 15,
    maxTemp: 36,
    allowedConditions: ['Clear', 'Clouds'],
  },
  {
    id: 'camping',
    name: 'Camping',
    icon: '🏕️',
    category: 'hobi',
    maxRain: 0,
    maxWindSpeed: 20,
    minTemp: 12,
    maxTemp: 30,
    allowedConditions: ['Clear'],
  },
];

export const ACTIVITY_ICONS = ['🏃', '🚴', '📸', '⚽', '🏕️', '🛵', '🎣', '🏊', '🧗', '🏸', '🎾', '🛺', '📚', '🍔', '🍱', '🍜', '☕'];

export const WEATHER_ICON_MAP = {
  Clear: '☀️',
  Clouds: '⛅',
  Rain: '🌧️',
  Drizzle: '🌦️',
  Thunderstorm: '⛈️',
  Snow: '❄️',
  Mist: '🌫️',
  Fog: '🌫️',
};