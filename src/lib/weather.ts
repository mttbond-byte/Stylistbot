import type { WeatherData } from "@/types/outfit";
import { ExternalServiceError } from "./errors";

const WEATHER_API_KEY = process.env.WEATHER_API_KEY;
const BASE_URL = "https://api.openweathermap.org/data/2.5";

// Cache weather data for 1 hour per location
const weatherCache = new Map<
  string,
  { data: WeatherData; expiry: number }
>();

export async function getWeather(location: string): Promise<WeatherData> {
  const cacheKey = location.toLowerCase().trim();
  const cached = weatherCache.get(cacheKey);
  if (cached && Date.now() < cached.expiry) {
    return cached.data;
  }

  try {
    const geoUrl = `${BASE_URL}/weather?q=${encodeURIComponent(location)}&appid=${WEATHER_API_KEY}&units=imperial`;
    const currentRes = await fetch(geoUrl);
    if (!currentRes.ok) {
      throw new Error(`Weather API returned ${currentRes.status}`);
    }
    const current = await currentRes.json();

    const forecastUrl = `${BASE_URL}/forecast?q=${encodeURIComponent(location)}&appid=${WEATHER_API_KEY}&units=imperial&cnt=8`;
    const forecastRes = await fetch(forecastUrl);
    const forecast = forecastRes.ok ? await forecastRes.json() : null;

    // Calculate high/low from forecast or use current
    let high = current.main.temp;
    let low = current.main.temp;
    if (forecast?.list) {
      for (const entry of forecast.list) {
        if (entry.main.temp > high) high = entry.main.temp;
        if (entry.main.temp < low) low = entry.main.temp;
      }
    }

    const condition = mapCondition(current.weather[0]?.main || "Clear");

    const weatherData: WeatherData = {
      location,
      date: new Date().toISOString().split("T")[0],
      temperature: {
        high: Math.round(high),
        low: Math.round(low),
        feelsLike: Math.round(current.main.feels_like),
      },
      condition,
      humidity: current.main.humidity,
      precipitation: forecast?.list?.[0]?.pop
        ? Math.round(forecast.list[0].pop * 100)
        : 0,
      uvIndex: 0, // Not available in free tier
    };

    weatherCache.set(cacheKey, {
      data: weatherData,
      expiry: Date.now() + 3600_000,
    });

    return weatherData;
  } catch (error) {
    throw new ExternalServiceError(
      "OpenWeatherMap",
      error instanceof Error ? error : undefined
    );
  }
}

function mapCondition(owmCondition: string): string {
  const conditionMap: Record<string, string> = {
    Clear: "sunny",
    Clouds: "cloudy",
    Rain: "rainy",
    Drizzle: "rainy",
    Snow: "snowy",
    Thunderstorm: "stormy",
    Mist: "cloudy",
    Fog: "cloudy",
    Haze: "cloudy",
  };
  return conditionMap[owmCondition] || "cloudy";
}
