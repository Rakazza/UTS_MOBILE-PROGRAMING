export const evaluateDecision = (activity, weather) => {
  const reasons = [];
  let isGo = true;

  if (weather.rain > activity.maxRain) {
    isGo = false;
    reasons.push(`Hujan ${weather.rain}mm (batas ${activity.maxRain}mm)`);
  }
  if (weather.windSpeed > activity.maxWindSpeed) {
    isGo = false;
    reasons.push(`Angin ${weather.windSpeed} km/h terlalu kencang`);
  }
  if (weather.temp < activity.minTemp) {
    isGo = false;
    reasons.push(`Suhu ${weather.temp}°C terlalu dingin (min ${activity.minTemp}°C)`);
  }
  if (weather.temp > activity.maxTemp) {
    isGo = false;
    reasons.push(`Suhu ${weather.temp}°C terlalu panas (maks ${activity.maxTemp}°C)`);
  }
  if (!activity.allowedConditions.includes(weather.condition)) {
    isGo = false;
    reasons.push(`Kondisi ${weather.condition} tidak ideal untuk aktivitas ini`);
  }

  if (isGo) {
    reasons.push(`Suhu ${weather.temp}°C, angin ${weather.windSpeed} km/h — kondisi aman!`);
  }

  return { decision: isGo ? 'GO' : 'NO', reasons };
};