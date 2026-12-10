// Nearby places from OpenStreetMap, through the public Overpass API.
// No key and no account. OpenStreetMap has no ratings or prices, so places are ranked by distance.

import type { Food, Meal } from '@/data/foods';

export type Coords = { latitude: number; longitude: number };

export type Place = {
  id: string;
  name: string;
  /** e.g. "Pizza · Italian" */
  kind: string;
  street?: string;
  hours?: string;
  latitude: number;
  longitude: number;
  /** Metres from the person. */
  distance: number;
};

const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';
const SEARCH_RADII = [1500, 4000]; // try close by first, then a little further
const HOW_MANY = 3;

/** Finds the closest places that serve `food`. Throws if the network request fails. */
export async function findNearby(food: Food, meal: Meal, at: Coords): Promise<Place[]> {
  for (const radius of SEARCH_RADII) {
    const places = await query(food, meal, at, radius);
    if (places.length >= HOW_MANY || radius === SEARCH_RADII[SEARCH_RADII.length - 1]) {
      return places.slice(0, HOW_MANY);
    }
  }
  return [];
}

async function query(food: Food, meal: Meal, at: Coords, radius: number): Promise<Place[]> {
  const around = `around:${radius},${at.latitude.toFixed(5)},${at.longitude.toFixed(5)}`;
  const cuisine = food.cuisine.replace(/"/g, '');
  // Restaurants and takeaways that list a matching cuisine; for breakfast, cafés too.
  const parts = [`nwr(${around})["amenity"~"^(restaurant|fast_food)$"]["cuisine"~"${cuisine}",i];`];
  if (meal === 'breakfast') parts.push(`nwr(${around})["amenity"="cafe"];`);
  const body = `[out:json][timeout:15];(${parts.join('')});out center tags 60;`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(OVERPASS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `data=${encodeURIComponent(body)}`,
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`Overpass answered ${response.status}`);
    const data = await response.json();
    return toPlaces(data, at);
  } finally {
    clearTimeout(timer);
  }
}

type Element = {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
};

function toPlaces(data: unknown, at: Coords): Place[] {
  const elements: Element[] = Array.isArray((data as any)?.elements) ? (data as any).elements : [];
  const seen = new Set<string>();
  const places: Place[] = [];
  for (const el of elements) {
    const tags = el.tags ?? {};
    const lat = el.lat ?? el.center?.lat;
    const lon = el.lon ?? el.center?.lon;
    const name = typeof tags.name === 'string' ? tags.name.trim() : '';
    if (!name || typeof lat !== 'number' || typeof lon !== 'number') continue;
    // The same restaurant can be mapped twice (as a point and as a building).
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    places.push({
      id: `${el.type}/${el.id}`,
      name,
      kind: describe(tags),
      street: tags['addr:street'],
      hours: shortHours(tags.opening_hours),
      latitude: lat,
      longitude: lon,
      distance: metres(at, { latitude: lat, longitude: lon }),
    });
  }
  return places.sort((a, b) => a.distance - b.distance);
}

function describe(tags: Record<string, string>) {
  const cuisine = (tags.cuisine ?? '')
    .split(';')
    .slice(0, 2)
    .map((c) => c.trim().replace(/_/g, ' '))
    .filter(Boolean)
    .map((c) => c[0].toUpperCase() + c.slice(1));
  const type = tags.amenity === 'fast_food' ? 'Takeaway' : tags.amenity === 'cafe' ? 'Café' : 'Restaurant';
  return cuisine.length ? cuisine.join(' · ') : type;
}

// Opening hours in OpenStreetMap can be long rules; show them only when short enough to read.
function shortHours(hours?: string) {
  if (!hours) return undefined;
  return hours.length <= 32 ? hours : undefined;
}

/** Straight-line distance in metres (haversine formula). */
function metres(a: Coords, b: Coords) {
  const R = 6371000;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.latitude - a.latitude);
  const dLon = rad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** "0.3 mi · 6 min walk" (UK style), counting a walk at about 80 m a minute. */
export function formatDistance(m: number) {
  const miles = Math.max(m / 1609.34, 0.1);
  const minutes = Math.max(1, Math.round(m / 80));
  return `${miles.toFixed(1)} mi · ${minutes} min walk`;
}

/** Google Maps directions to a place, walking by default. */
export function directionsUrl(place: Place) {
  const dest = `${place.latitude},${place.longitude}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${dest}&travelmode=walking`;
}
