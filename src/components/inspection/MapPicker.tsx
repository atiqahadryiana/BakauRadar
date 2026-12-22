"use client";

/**
 * MapPicker – Amazon Location Service (MapLibre GL JS) component.
 *
 * Required env vars (NEXT_PUBLIC_*):
 *   NEXT_PUBLIC_AWS_REGION          e.g. ap-southeast-5
 *   NEXT_PUBLIC_ALS_MAP_NAME        e.g. bakauradar-street
 *   NEXT_PUBLIC_ALS_SAT_MAP_NAME    e.g. bakauradar-satellite  (optional)
 *   NEXT_PUBLIC_ALS_API_KEY         your Amazon Location Service API key
 *   NEXT_PUBLIC_ALS_PLACE_INDEX     e.g. bakauradar-places     (optional)
 *
 * Falls back to manual lat/lng input if the map fails to load.
 */

import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { Crosshair, Layers, MapPin, Navigation, Search } from "lucide-react";

// ─── Types ──────────────────────────────────────────────────────────────────

export interface LatLng {
  lat: number;
  lng: number;
  accuracyM?: number;
}

export interface FlyTarget {
  lat: number;
  lng: number;
  zoom?: number;
  /** Optional bounds to fit instead of flying to a point */
  bounds?: [number, number, number, number];
}

interface MapPickerProps {
  value: string;
  onChange: (value: string, latLng: LatLng | null) => void;
  initialBounds?: [number, number, number, number];
  initialCentre?: [number, number];
  initialZoom?: number;
  /** When this prop changes (new object reference), the map flies to it */
  flyToTarget?: FlyTarget | null;
  disabled?: boolean;
}

// ─── Malaysia bounds ─────────────────────────────────────────────────────────
const MY_BOUNDS = { latMin: 0.5, latMax: 7.5, lngMin: 99, lngMax: 120 };

function isValidMalaysiaCoord(lat: number, lng: number): boolean {
  return (
    lat >= MY_BOUNDS.latMin && lat <= MY_BOUNDS.latMax &&
    lng >= MY_BOUNDS.lngMin && lng <= MY_BOUNDS.lngMax
  );
}

function parseCoord(raw: string): LatLng | null {
  const parts = raw.split(",").map((s) => s.trim());
  if (parts.length !== 2) return null;
  const lat = parseFloat(parts[0]);
  const lng = parseFloat(parts[1]);
  if (isNaN(lat) || isNaN(lng)) return null;
  return { lat, lng };
}

function formatCoord(lat: number, lng: number): string {
  return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
}

// ─── Env config ──────────────────────────────────────────────────────────────
const ALS_REGION    = process.env.NEXT_PUBLIC_AWS_REGION ?? "ap-southeast-5";
const ALS_MAP       = process.env.NEXT_PUBLIC_ALS_MAP_NAME ?? "";
const ALS_SAT_MAP   = process.env.NEXT_PUBLIC_ALS_SAT_MAP_NAME ?? "";
const ALS_API_KEY   = process.env.NEXT_PUBLIC_ALS_API_KEY ?? "";
const ALS_PLACE_IDX = process.env.NEXT_PUBLIC_ALS_PLACE_INDEX ?? "";

// Free fallback tiles — no API key required (OpenFreeMap)
const FALLBACK_STYLE     = "https://tiles.openfreemap.org/styles/liberty";
const FALLBACK_SAT_STYLE = "https://tiles.openfreemap.org/styles/bright";

function mapStyleUrl(mapName: string) {
  if (ALS_API_KEY && mapName) {
    return `https://maps.geo.${ALS_REGION}.amazonaws.com/maps/v0/maps/${mapName}/style-descriptor?key=${ALS_API_KEY}`;
  }
  return FALLBACK_STYLE;
}

function satStyleUrl() {
  if (ALS_API_KEY && ALS_SAT_MAP) {
    return `https://maps.geo.${ALS_REGION}.amazonaws.com/maps/v0/maps/${ALS_SAT_MAP}/style-descriptor?key=${ALS_API_KEY}`;
  }
  return FALLBACK_SAT_STYLE;
}

// Map always available — uses free tiles when ALS creds not configured
const MAP_AVAILABLE = true;

/** Imperative handle exposed via ref so parent can call flyTo directly. */
export interface MapPickerHandle {
  flyTo(target: FlyTarget): void;
}

// ─── Component ───────────────────────────────────────────────────────────────

const MapPicker = forwardRef<MapPickerHandle, MapPickerProps>(function MapPicker({
  value,
  onChange,
  initialBounds,
  initialCentre = [109.5, 4.0],
  initialZoom = 5,
  flyToTarget,
  disabled = false,
}, ref) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<unknown>(null);
  const markerRef = useRef<unknown>(null);

  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapError, setMapError] = useState(false);
  const [isSatellite, setIsSatellite] = useState(false);
  const [rawInput, setRawInput] = useState(value ?? "");
  const [inputError, setInputError] = useState<string | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchResults, setSearchResults] = useState<Array<{ label: string; lat: number; lng: number }>>([]);

  // Geolocation requires HTTPS — detect at runtime
  const geoAvailable =
    typeof window !== "undefined" &&
    typeof navigator !== "undefined" &&
    Boolean(navigator.geolocation) &&
    (window.location.protocol === "https:" || window.location.hostname === "localhost");

  // Sync rawInput when parent resets form
  useEffect(() => { setRawInput(value ?? ""); }, [value]);

  // ── Map initialisation ────────────────────────────────────────────────────
  useEffect(() => {
    if (!MAP_AVAILABLE || !mapContainerRef.current || mapRef.current) return;
    if (typeof window === "undefined") return;

    let cancelled = false;

    import("maplibre-gl").then((maplibre) => {
      if (cancelled || !mapContainerRef.current) return;

      // maplibre-gl exports its classes at the top level
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const ml = maplibre as any;

      try {
        const map = new ml.Map({
          container: mapContainerRef.current,
          style: mapStyleUrl(ALS_MAP),          center: initialCentre,
          zoom: initialZoom,
          attributionControl: false,
        });

        mapRef.current = map;

        map.on("load", () => {
          if (cancelled) return;
          setMapLoaded(true);

          if (initialBounds) {
            const [swLng, swLat, neLng, neLat] = initialBounds;
            map.fitBounds([[swLng, swLat], [neLng, neLat]], { padding: 40, duration: 500 });
          }

          const parsed = parseCoord(value);
          if (parsed && isValidMalaysiaCoord(parsed.lat, parsed.lng)) {
            placeMarker(ml, map, parsed.lat, parsed.lng);
          }
        });

        map.on("error", () => setMapError(true));

        map.on("click", (e: { lngLat: { lat: number; lng: number } }) => {
          if (disabled) return;
          const { lat, lng } = e.lngLat;
          placeMarker(ml, map, lat, lng);
          emitCoord(lat, lng);
        });
      } catch {
        setMapError(true);
      }
    }).catch(() => setMapError(true));

    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // only on mount

  // ── Helpers ───────────────────────────────────────────────────────────────

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function placeMarker(ml: any, map: any, lat: number, lng: number) {
    if (markerRef.current) {
      (markerRef.current as import("maplibre-gl").Marker).remove();
    }
    const marker = new ml.Marker({ draggable: !disabled, color: "#10B981" })
      .setLngLat([lng, lat])
      .addTo(map);

    marker.on("dragend", () => {
      const { lat: mLat, lng: mLng } = marker.getLngLat();
      emitCoord(mLat, mLng);
    });

    markerRef.current = marker;
  }

  const emitCoord = useCallback((lat: number, lng: number, accuracyM?: number) => {
    const formatted = formatCoord(lat, lng);
    setRawInput(formatted);
    setInputError(null);
    setGpsAccuracy(accuracyM ?? null);
    onChange(formatted, { lat, lng, accuracyM });
  }, [onChange]);

  // ── Pending fly queue (calls that arrive before map loads) ────────────────
  const pendingFlyRef = useRef<FlyTarget | null>(null);

  function applyFly(target: FlyTarget) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const map = mapRef.current as any;
    if (!map || !mapLoaded) {
      pendingFlyRef.current = target; // store for when map loads
      return;
    }
    if (target.bounds) {
      const [swLng, swLat, neLng, neLat] = target.bounds;
      map.fitBounds([[swLng, swLat], [neLng, neLat]], { padding: 50, duration: 800 });
    } else {
      map.flyTo({ center: [target.lng, target.lat], zoom: target.zoom ?? 13, duration: 900 });
    }
  }

  // Drain the pending queue when map finishes loading
  useEffect(() => {
    if (!mapLoaded) return;
    if (pendingFlyRef.current) {
      applyFly(pendingFlyRef.current);
      pendingFlyRef.current = null;
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapLoaded]);

  // ── Expose imperative handle ──────────────────────────────────────────────
  useImperativeHandle(ref, () => ({
    flyTo(target: FlyTarget) {
      applyFly(target);
    },
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [mapLoaded]);

  // ── Layer toggle ──────────────────────────────────────────────────────────
  function toggleLayer() {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const map = mapRef.current as any;
    if (!map) return;
    const nextSat = !isSatellite;
    setIsSatellite(nextSat);
    map.setStyle(nextSat ? satStyleUrl() : mapStyleUrl(ALS_MAP));
  }

  // ── Fly to bounds (from parent state selection) ──────────────────────────
  const prevBoundsRef = useRef<[number, number, number, number] | undefined>(undefined);
  useEffect(() => {
    if (!mapLoaded || !initialBounds) return;
    if (JSON.stringify(initialBounds) === JSON.stringify(prevBoundsRef.current)) return;
    prevBoundsRef.current = initialBounds;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const map = mapRef.current as any;
    if (!map) return;
    const [swLng, swLat, neLng, neLat] = initialBounds;
    map.fitBounds([[swLng, swLat], [neLng, neLat]], { padding: 40, duration: 600 });
  }, [initialBounds, mapLoaded]);

  // ── Reactive flyTo when site / state is selected ──────────────────────────
  const prevFlyTargetRef = useRef<FlyTarget | null | undefined>(undefined);
  useEffect(() => {
    if (!mapLoaded || !flyToTarget) return;
    if (flyToTarget === prevFlyTargetRef.current) return;
    prevFlyTargetRef.current = flyToTarget;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const map = mapRef.current as any;
    if (!map) return;

    if (flyToTarget.bounds) {
      const [swLng, swLat, neLng, neLat] = flyToTarget.bounds;
      map.fitBounds([[swLng, swLat], [neLng, neLat]], { padding: 40, duration: 700 });
    } else {
      map.flyTo({
        center: [flyToTarget.lng, flyToTarget.lat],
        zoom: flyToTarget.zoom ?? 13,
        duration: 900,
        essential: true,
      });
    }
  }, [flyToTarget, mapLoaded]);
  // ── Fly to point (internal helper) ───────────────────────────────────────
  function flyToPoint(lat: number, lng: number, zoom = 13) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const map = mapRef.current as any;
    if (!map) return;
    map.flyTo({ center: [lng, lat], zoom, duration: 800 });
  }

  // ── Geolocation ───────────────────────────────────────────────────────────
  function handleGeolocate() {
    if (!navigator.geolocation) {
      setInputError("Geolocation is not supported by your browser.");
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsLoading(false);
        const { latitude, longitude, accuracy } = pos.coords;
        if (!isValidMalaysiaCoord(latitude, longitude)) {
          setInputError("Your location appears to be outside Malaysia.");
          return;
        }
        import("maplibre-gl").then((ml) => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const lib = ml as any;
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const map = mapRef.current as any;
          if (map) placeMarker(lib, map, latitude, longitude);
          flyToPoint(latitude, longitude, 15);
        });
        emitCoord(latitude, longitude, Math.round(accuracy));
      },
      (err) => {
        setGpsLoading(false);
        setInputError(`Location error: ${err.message}`);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  // ── Manual input ──────────────────────────────────────────────────────────
  function handleManualInput(raw: string) {
    setRawInput(raw);
    if (!raw.trim()) {
      setInputError(null);
      onChange("", null);
      return;
    }
    const parsed = parseCoord(raw);
    if (!parsed) {
      setInputError("Enter as: 4.85000, 100.63000");
      onChange(raw, null);
      return;
    }
    if (!isValidMalaysiaCoord(parsed.lat, parsed.lng)) {
      setInputError("Coordinates must be within Malaysia (lat 0.5–7.5, lng 99–120).");
      onChange(raw, null);
      return;
    }
    setInputError(null);
    setGpsAccuracy(null);
    onChange(raw, parsed);

    import("maplibre-gl").then((ml) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const lib = ml as any;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const map = mapRef.current as any;
      if (map) {
        placeMarker(lib, map, parsed.lat, parsed.lng);
        flyToPoint(parsed.lat, parsed.lng, 13);
      }
    });
  }

  // ── Place search ──────────────────────────────────────────────────────────
  async function handleSearch() {
    if (!searchQuery.trim() || !ALS_PLACE_IDX || !ALS_API_KEY) return;
    setSearchLoading(true);
    setSearchResults([]);
    try {
      const url = new URL(
        `https://places.geo.${ALS_REGION}.amazonaws.com/places/v0/indexes/${ALS_PLACE_IDX}/search/text`
      );
      url.searchParams.set("key", ALS_API_KEY);
      const body = {
        Text: searchQuery,
        FilterCountries: ["MYS"],
        MaxResults: 5,
      };
      const res = await fetch(url.toString(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      const results = (data.Results ?? []).map((r: { Place?: { Label?: string; Geometry?: { Point?: [number, number] } } }) => ({
        label: r.Place?.Label ?? "Unknown",
        lng: r.Place?.Geometry?.Point?.[0] ?? 0,
        lat: r.Place?.Geometry?.Point?.[1] ?? 0,
      }));
      setSearchResults(results);
    } catch {
      // Silently ignore search errors
    } finally {
      setSearchLoading(false);
    }
  }

  // ── Render ────────────────────────────────────────────────────────────────

  const inputBaseStyle: React.CSSProperties = {
    height: "40px",
    borderRadius: "10px",
    border: `1px solid ${inputError ? "#EF4444" : "#D1D5DB"}`,
    backgroundColor: "#fff",
    fontSize: "13px",
    padding: "0 12px",
    width: "100%",
    fontFamily: "inherit",
    outline: "none",
    color: "#111827",
    boxSizing: "border-box",
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>

      {/* ── Map container ─────────────────────────────────────────────────── */}
      {MAP_AVAILABLE && !mapError ? (
        <div style={{ position: "relative", borderRadius: "10px", overflow: "hidden", border: "1px solid #D1D5DB" }}>
          {/* Map div */}
          <div
            ref={mapContainerRef}
            style={{ height: "280px", width: "100%" }}
          />

          {/* Loading overlay */}
          {!mapLoaded && (
            <div style={{
              position: "absolute", inset: 0,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: "#F0FDF9", color: "#6B7280", fontSize: "13px", gap: "8px"
            }}>
              <Crosshair className="w-4 h-4 animate-spin" style={{ color: "#10B981" }} />
              Loading map…
            </div>
          )}

          {/* Controls: layer toggle + geolocate */}
          <div style={{ position: "absolute", top: "8px", right: "8px", display: "flex", flexDirection: "column", gap: "6px" }}>
            {/* Layer toggle — always available */}
            <button
              type="button"
              title={isSatellite ? "Switch to Street view" : "Switch to Detailed view"}
              onClick={toggleLayer}
              style={{
                width: "32px", height: "32px", borderRadius: "8px",
                background: isSatellite ? "#10B981" : "white",
                border: "1px solid #D1D5DB",
                display: "flex", alignItems: "center", justifyContent: "center",
                cursor: "pointer", boxShadow: "0 1px 4px rgba(0,0,0,.12)"
              }}
            >
              <Layers className="w-4 h-4" style={{ color: isSatellite ? "white" : "#374151" }} />
            </button>
            {/* Geolocate */}
            {geoAvailable && (
            <button
              type="button"
              title="Use my current location"
              onClick={handleGeolocate}
              disabled={gpsLoading || disabled}
              style={{
                width: "32px", height: "32px", borderRadius: "8px",
                background: gpsLoading ? "#F0FDF9" : "white",
                border: "1px solid #D1D5DB",
                display: "flex", alignItems: "center", justifyContent: "center",
                cursor: gpsLoading ? "wait" : "pointer",
                boxShadow: "0 1px 4px rgba(0,0,0,.12)"
              }}
            >
              <Navigation
                className={`w-4 h-4 ${gpsLoading ? "animate-pulse" : ""}`}
                style={{ color: gpsLoading ? "#10B981" : "#374151" }}
              />
            </button>
            )}
          </div>

          {/* Search box over map (only if place index configured) */}
          {ALS_PLACE_IDX && (
            <div style={{ position: "absolute", top: "8px", left: "8px", width: "calc(100% - 60px)", maxWidth: "280px" }}>
              <div style={{ display: "flex", gap: "4px" }}>
                <input
                  type="text"
                  placeholder="Search place…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void handleSearch(); }}}
                  style={{
                    flex: 1, height: "32px", borderRadius: "8px",
                    border: "1px solid #D1D5DB", fontSize: "12px",
                    padding: "0 10px", background: "white", outline: "none",
                    fontFamily: "inherit", boxShadow: "0 1px 4px rgba(0,0,0,.1)"
                  }}
                />
                <button
                  type="button"
                  onClick={() => void handleSearch()}
                  disabled={searchLoading}
                  style={{
                    width: "32px", height: "32px", borderRadius: "8px",
                    background: "white", border: "1px solid #D1D5DB",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    cursor: "pointer", boxShadow: "0 1px 4px rgba(0,0,0,.1)"
                  }}
                >
                  <Search className="w-3.5 h-3.5" style={{ color: "#374151" }} />
                </button>
              </div>
              {/* Search results dropdown */}
              {searchResults.length > 0 && (
                <div style={{
                  marginTop: "4px", background: "white", borderRadius: "8px",
                  border: "1px solid #E5E7EB", boxShadow: "0 4px 12px rgba(0,0,0,.1)",
                  overflow: "hidden"
                }}>
                  {searchResults.map((r, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        emitCoord(r.lat, r.lng);
                        flyToPoint(r.lat, r.lng, 13);
                        setSearchResults([]);
                        setSearchQuery("");
                        import("maplibre-gl").then((ml) => {
                          // eslint-disable-next-line @typescript-eslint/no-explicit-any
                          const lib = ml as any;
                          // eslint-disable-next-line @typescript-eslint/no-explicit-any
                          const map = mapRef.current as any;
                          if (map) placeMarker(lib, map, r.lat, r.lng);
                        });
                      }}
                      style={{
                        display: "block", width: "100%", textAlign: "left",
                        padding: "7px 10px", fontSize: "12px", color: "#374151",
                        background: "transparent", border: "none", cursor: "pointer",
                        borderBottom: i < searchResults.length - 1 ? "1px solid #F3F4F6" : "none",
                      }}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Hint text at bottom of map */}
          <div style={{
            position: "absolute", bottom: "6px", left: "8px",
            fontSize: "11px", color: "#6B7280", background: "rgba(255,255,255,0.85)",
            borderRadius: "4px", padding: "2px 6px", pointerEvents: "none"
          }}>
            Click map or drag pin to set location
          </div>
        </div>
      ) : mapError ? (
        /* Fallback when map fails */
        <div style={{
          borderRadius: "10px", border: "1px dashed #CBD5E1",
          background: "#F8FAFC", padding: "16px", textAlign: "center",
          fontSize: "12px", color: "#6B7280", display: "flex",
          flexDirection: "column", alignItems: "center", gap: "6px"
        }}>
          <MapPin className="w-5 h-5" style={{ color: "#CBD5E1" }} />
          <span>Map unavailable — enter coordinates manually below.</span>
        </div>
      ) : null}

      {/* ── Manual Lat/Lng input ───────────────────────────────────────────── */}
      <div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
          <label
            htmlFor="field-coordinates"
            style={{ fontSize: "13px", fontWeight: 500, color: "#374151" }}
          >
            GPS (Lat, Lng)
          </label>
          {/* Geolocate fallback button (shown when no map) */}
          {(!MAP_AVAILABLE || mapError) && geoAvailable && (
            <button
              type="button"
              onClick={handleGeolocate}
              disabled={gpsLoading || disabled}
              style={{
                fontSize: "11px", color: "#10B981", fontWeight: 500,
                background: "none", border: "none", cursor: "pointer",
                display: "flex", alignItems: "center", gap: "4px", padding: 0
              }}
            >
              <Navigation className="w-3.5 h-3.5" />
              {gpsLoading ? "Detecting…" : "Use my location"}
            </button>
          )}
          {/* Accuracy hint */}
          {gpsAccuracy !== null && (
            <span style={{ fontSize: "11px", color: "#6B7280" }}>
              Accuracy: ±{gpsAccuracy} m
            </span>
          )}
        </div>
        <input
          id="field-coordinates"
          type="text"
          placeholder="4.85000, 100.63000"
          value={rawInput}
          disabled={disabled}
          onChange={(e) => handleManualInput(e.target.value)}
          style={{
            ...inputBaseStyle,
            fontFamily: "var(--font-mono, ui-monospace, monospace)",
            height: "44px",
          }}
          aria-invalid={Boolean(inputError)}
          aria-describedby={inputError ? "coords-error" : undefined}
        />
        {inputError && (
          <p id="coords-error" style={{ marginTop: "5px", fontSize: "12px", color: "#EF4444" }}>
            {inputError}
          </p>
        )}
        {!inputError && rawInput && !mapError && MAP_AVAILABLE && (
          <p style={{ marginTop: "5px", fontSize: "11px", color: "#6B7280" }}>
            Format: lat, lng — 5 decimal places recommended.
          </p>
        )}
      </div>
    </div>
  );
});

export default MapPicker;
