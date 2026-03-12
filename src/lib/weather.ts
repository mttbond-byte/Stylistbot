import type { WeatherData } from "@/types";
import NodeCache from "node-cache";

const cache = new NodeCache({ stdTTL: 1800 }); // 30 min cache for weather

const WEATHER_API_KEY = process.env.WEATHER_API_KEY;
const WEATHER_BASE_URL = "https://api.openweathermap.org/data/2.5/weather";

export async function getWeather(location: string): Promise<WeatherData> {
  const cacheKey = `weather:${location.toLowerCase()}`;
  const cached = cache.get<WeatherData>(cacheKey);
  if (cached) return cached;

  if (!WEATHER_API_KEY) {
    // Return mock data if no API key configured
    return getMockWeather(location);
  }

  const url = `${WEATHER_BASE_URL}?q=${encodeURIComponent(location)}&appid=${WEATHER_API_KEY}&units=imperial`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Weather API error: ${response.status}`);
  }

  const data = await response.json();

  const weather: WeatherData = {
    temperature: Math.round(data.main.temp),
    feelsLike: Math.round(data.main.feels_like),
    condition: data.weather[0].main,
    humidity: data.main.humidity,
    windSpeed: Math.round(data.wind.speed),
    icon: data.weather[0].icon,
    location: `${data.name}, ${data.sys.country}`,
  };

  cache.set(cacheKey, weather);
  return weather;
}

export async function getWeatherByCoords(
  lat: number,
  lon: number
): Promise<WeatherData> {
  const cacheKey = `weather:${lat},${lon}`;
  const cached = cache.get<WeatherData>(cacheKey);
  if (cached) return cached;

  if (!WEATHER_API_KEY) {
    return getMockWeather("Your Location");
  }

  const url = `${WEATHER_BASE_URL}?lat=${lat}&lon=${lon}&appid=${WEATHER_API_KEY}&units=imperial`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Weather API error: ${response.status}`);
  }

  const data = await response.json();

  const weather: WeatherData = {
    temperature: Math.round(data.main.temp),
    feelsLike: Math.round(data.main.feels_like),
    condition: data.weather[0].main,
    humidity: data.main.humidity,
    windSpeed: Math.round(data.wind.speed),
    icon: data.weather[0].icon,
    location: `${data.name}, ${data.sys.country}`,
  };

  cache.set(cacheKey, weather);
  return weather;
}

function getMockWeather(location: string): WeatherData {
  return {
    temperature: 72,
    feelsLike: 70,
    condition: "Clear",
    humidity: 45,
    windSpeed: 8,
    icon: "01d",
    location,
  };
}

export function getWeatherRecommendation(weather: WeatherData): string {
  const temp = weather.temperature;

  if (temp < 32) return "Heavy layers, insulated outerwear, winter accessories essential";
  if (temp < 50) return "Warm layers, medium jacket or coat recommended";
  if (temp < 65) return "Light layers, a light jacket or cardigan";
  if (temp < 80) return "Comfortable single layers, breathable fabrics";
  return "Light, breathable clothing, minimal layers, sun protection";
}
