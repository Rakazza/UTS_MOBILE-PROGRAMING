import axios from 'axios';
import { OPENWEATHER_API_KEY, OPENWEATHER_BASE_URL } from '../constants/weatherRules';

export const getWeatherByCoords = async (lat, lon) => {
  try {
    const res = await axios.get(`${OPENWEATHER_BASE_URL}/weather`, {
      params: {
        lat,
        lon,
        appid: OPENWEATHER_API_KEY,
        units: 'metric',
        lang: 'id',
      },
    });
    const d = res.data;
    return {
      temp: Math.round(d.main.temp),
      feelsLike: Math.round(d.main.feels_like),
      humidity: d.main.humidity,
      windSpeed: Math.round(d.wind.speed * 3.6),
      condition: d.weather[0].main,
      description: d.weather[0].description,
      rain: d.rain?.['1h'] ?? 0,
      city: d.name,
      iconCode: d.weather[0].icon,
    };
  } catch (e) {
    throw new Error('Gagal mengambil data cuaca. Cek koneksi atau API key.');
  }
};