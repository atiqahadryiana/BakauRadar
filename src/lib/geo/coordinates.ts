export interface LatLng {
  lat: number;
  lng: number;
  accuracyM?: number;
}

export const MALAYSIA_BOUNDS = {
  latMin: 0.5,
  latMax: 7.5,
  lngMin: 99,
  lngMax: 120,
} as const;

export const ALS_REGION = process.env.NEXT_PUBLIC_AWS_REGION ?? "ap-southeast-5";
export const ALS_MAP = process.env.NEXT_PUBLIC_ALS_MAP_NAME ?? "";
export const ALS_SAT_MAP = process.env.NEXT_PUBLIC_ALS_SAT_MAP_NAME ?? "";
export const ALS_API_KEY = process.env.NEXT_PUBLIC_ALS_API_KEY ?? "";
export const ALS_PLACE_IDX = process.env.NEXT_PUBLIC_ALS_PLACE_INDEX ?? "";

const FALLBACK_STYLE = "https://tiles.openfreemap.org/styles/liberty";
const FALLBACK_SAT_STYLE = "https://tiles.openfreemap.org/styles/bright";

export function isValidMalaysiaCoord(lat: number, lng: number): boolean {
  return (
    lat >= MALAYSIA_BOUNDS.latMin &&
    lat <= MALAYSIA_BOUNDS.latMax &&
    lng >= MALAYSIA_BOUNDS.lngMin &&
    lng <= MALAYSIA_BOUNDS.lngMax
  );
}

export function parseCoord(raw: string): LatLng | null {
  const parts = raw.split(",").map((s) => s.trim());
  if (parts.length !== 2) return null;
  const lat = parseFloat(parts[0]);
  const lng = parseFloat(parts[1]);
  if (isNaN(lat) || isNaN(lng)) return null;
  return { lat, lng };
}

export function formatCoord(lat: number, lng: number): string {
  return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
}

export function mapStyleUrl(mapName: string): string {
  if (ALS_API_KEY && mapName) {
    return `https://maps.geo.${ALS_REGION}.amazonaws.com/maps/v0/maps/${mapName}/style-descriptor?key=${ALS_API_KEY}`;
  }
  return FALLBACK_STYLE;
}

export function satStyleUrl(): string {
  if (ALS_API_KEY && ALS_SAT_MAP) {
    return `https://maps.geo.${ALS_REGION}.amazonaws.com/maps/v0/maps/${ALS_SAT_MAP}/style-descriptor?key=${ALS_API_KEY}`;
  }
  return FALLBACK_SAT_STYLE;
}
