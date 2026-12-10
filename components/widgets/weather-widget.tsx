"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSnow, CloudSun, Sun, Wind } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useStore } from "@/lib/store";
import { Panel } from "@/components/ui/panel";
import { Skeleton } from "@/components/ui/skeleton";

type Weather = { place: string; temp: number; code: number; high: number; low: number; wind: number };

// Open-Meteo weather codes → words and an icon. https://open-meteo.com/en/docs
function describe(code: number): { text: string; icon: LucideIcon } {
  if (code === 0) return { text: "Clear", icon: Sun };
  if (code <= 2) return { text: "Partly cloudy", icon: CloudSun };
  if (code === 3) return { text: "Overcast", icon: Cloud };
  if (code <= 48) return { text: "Foggy", icon: CloudFog };
  if (code <= 57) return { text: "Drizzle", icon: CloudDrizzle };
  if (code <= 67 || (code >= 80 && code <= 82)) return { text: "Rain", icon: CloudRain };
  if (code <= 77 || code === 85 || code === 86) return { text: "Snow", icon: CloudSnow };
  return { text: "Thunderstorms", icon: CloudLightning };
}

/** Current weather for the city in Settings. Free, no account needed (Open-Meteo). */
export function WeatherWidget() {
  const city = useStore((s) => s.settings.city);
  const [data, setData] = useState<Weather | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!city.trim()) return;
    let cancelled = false;
    const cacheKey = `weather:${city.toLowerCase()}`;
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) {
      const { at, value } = JSON.parse(cached);
      if (Date.now() - at < 30 * 60_000) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- using a recent saved copy instead of asking again
        setData(value);
        return;
      }
    }
    (async () => {
      try {
        setError("");
        const geo = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`).then((r) => r.json());
        const place = geo.results?.[0];
        if (!place) throw new Error(`Couldn't find "${city}". Check the city name in Settings.`);
        const w = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`,
        ).then((r) => r.json());
        const value: Weather = {
          place: place.name,
          temp: Math.round(w.current.temperature_2m),
          code: w.current.weather_code,
          wind: Math.round(w.current.wind_speed_10m),
          high: Math.round(w.daily.temperature_2m_max[0]),
          low: Math.round(w.daily.temperature_2m_min[0]),
        };
        sessionStorage.setItem(cacheKey, JSON.stringify({ at: Date.now(), value }));
        if (!cancelled) setData(value);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error && e.message.startsWith("Couldn't") ? e.message : "Weather is unavailable right now. Check your internet connection.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [city]);

  const info = data ? describe(data.code) : null;

  return (
    <Panel className="p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-[15px] font-semibold tracking-tight">Weather</h2>
        <Link href="/settings" className="text-xs text-muted hover:text-ink">
          {data?.place ?? (city || "Set city")}
        </Link>
      </div>
      {error ? (
        <p className="mt-3 text-sm text-muted">{error}</p>
      ) : !data || !info ? (
        <div className="mt-4 flex items-center gap-4">
          <Skeleton className="h-12 w-12 rounded-full" />
          <Skeleton className="h-10 w-28" />
        </div>
      ) : (
        <div className="mt-3 flex items-center gap-4">
          <info.icon size={44} strokeWidth={1.5} className="text-accent-text" />
          <div>
            <p className="tabular font-display text-4xl leading-none font-semibold tracking-tight">{data.temp}°</p>
            <p className="mt-1 text-sm text-muted">{info.text}</p>
          </div>
          <div className="tabular ml-auto text-right text-xs text-muted">
            <p>
              H {data.high}° · L {data.low}°
            </p>
            <p className="mt-1 inline-flex items-center gap-1">
              <Wind size={12} /> {data.wind} km/h
            </p>
          </div>
        </div>
      )}
    </Panel>
  );
}
