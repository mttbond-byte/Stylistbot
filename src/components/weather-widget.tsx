"use client";

import { useEffect, useState } from "react";
import { useAppStore } from "@/lib/store";
import { temperatureColor } from "@/lib/utils";

export function WeatherWidget() {
  const { weather, setWeather, setLocation } = useAppStore();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (weather) return;

    // Try to get user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          setLoading(true);
          try {
            const res = await fetch(
              `/api/weather?lat=${position.coords.latitude}&lon=${position.coords.longitude}`
            );
            const data = await res.json();
            if (data.success) {
              setWeather(data.data);
              setLocation(data.data.location);
            }
          } catch {
            // Fallback to default
          } finally {
            setLoading(false);
          }
        },
        () => {
          // Geolocation denied - use default
          fetchWeatherByCity("New York");
        }
      );
    }
  }, [weather, setWeather, setLocation]);

  async function fetchWeatherByCity(city: string) {
    setLoading(true);
    try {
      const res = await fetch(`/api/weather?location=${encodeURIComponent(city)}`);
      const data = await res.json();
      if (data.success) {
        setWeather(data.data);
        setLocation(data.data.location);
      }
    } catch {
      // Silently fail
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-sm text-gray-400">
        <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-violet-500" />
        Loading weather...
      </div>
    );
  }

  if (!weather) return null;

  return (
    <div className="flex items-center gap-3 rounded-lg bg-gray-50 px-4 py-2">
      <div className={`text-2xl font-bold ${temperatureColor(weather.temperature)}`}>
        {weather.temperature}°F
      </div>
      <div className="text-xs text-gray-500">
        <div className="font-medium text-gray-700">{weather.condition}</div>
        <div>{weather.location}</div>
      </div>
    </div>
  );
}
