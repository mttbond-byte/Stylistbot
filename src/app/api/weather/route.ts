import { NextRequest, NextResponse } from "next/server";
import { getWeather, getWeatherByCoords } from "@/lib/weather";

export async function GET(request: NextRequest) {
  try {
    const location = request.nextUrl.searchParams.get("location");
    const lat = request.nextUrl.searchParams.get("lat");
    const lon = request.nextUrl.searchParams.get("lon");

    let weather;
    if (lat && lon) {
      weather = await getWeatherByCoords(parseFloat(lat), parseFloat(lon));
    } else if (location) {
      weather = await getWeather(location);
    } else {
      return NextResponse.json(
        { success: false, error: "location or lat/lon required" },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, data: weather });
  } catch (error) {
    console.error("Weather error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch weather" },
      { status: 500 }
    );
  }
}
