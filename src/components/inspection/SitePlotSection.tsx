"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { ChevronDown, ChevronUp, MapPin } from "lucide-react";
import { MY_STATES, MANGROVE_RESERVES, getReservesForState, getStateConfig } from "@/data/malaysiaSites";
import type { LatLng, FlyTarget, MapPickerHandle } from "@/components/inspection/MapPicker";

// Dynamic-import MapPicker so maplibre-gl is never bundled server-side
const MapPicker = dynamic(() => import("@/components/inspection/MapPicker"), {
  ssr: false,
  loading: () => (
    <div style={{
      height: "280px", borderRadius: "10px", border: "1px solid #E5E7EB",
      background: "#F0FDF9", display: "flex", alignItems: "center",
      justifyContent: "center", fontSize: "13px", color: "#6B7280", gap: "8px"
    }}>
      <MapPin className="w-4 h-4 animate-pulse" style={{ color: "#10B981" }} />
      Loading map…
    </div>
  ),
});

// ─── Props ────────────────────────────────────────────────────────────────────

interface SitePlotSectionProps {
  /** Raw field values from formData */
  siteName: string | null;
  plotCode: string | null;
  coordinates: string | null;
  /** Setters — keep the same field names as RawInspectionInput */
  onSiteNameChange: (v: string | null) => void;
  onPlotCodeChange: (v: string | null) => void;
  onCoordinatesChange: (v: string | null) => void;
  /** Section open/close */
  isOpen: boolean;
  onToggle: () => void;
  /** Shared input + focus helpers from parent */
  getInputStyles: (error: boolean) => React.CSSProperties;
  handleInputFocus: (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
  handleInputBlur: (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>, error: boolean) => void;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const OTHER = "Other (type manually)";

function parseSiteFromValue(value: string | null): { state: string; site: string } {
  if (!value) return { state: "", site: "" };
  // If value matches a known reserve name, reverse-look up its state
  const reserve = MANGROVE_RESERVES.find((r) => r.name === value);
  if (reserve) return { state: reserve.state, site: reserve.name };
  // Otherwise treat as free-text site, unknown state
  return { state: "", site: value };
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function SitePlotSection({
  siteName,
  plotCode,
  coordinates,
  onSiteNameChange,
  onPlotCodeChange,
  onCoordinatesChange,
  isOpen,
  onToggle,
  getInputStyles,
  handleInputFocus,
  handleInputBlur,
}: SitePlotSectionProps) {
  const { state: initState, site: initSite } = parseSiteFromValue(siteName);

  const [selectedState, setSelectedState] = useState(initState);
  const [selectedSite, setSelectedSite] = useState(initSite);
  const [manualSite, setManualSite] = useState(
    initSite && initSite !== OTHER ? (MANGROVE_RESERVES.find(r => r.name === initSite) ? "" : initSite) : ""
  );
  const mapRef = useRef<MapPickerHandle>(null);
  const [coordsLatLng, setCoordsLatLng] = useState<LatLng | null>(null);

  // Tracks whether the next siteName prop change was caused by THIS component
  // (user interacting with its own State/Site controls) vs. an external
  // source (e.g. loading a sample record, which writes site_name directly
  // into formData). Only external changes should re-derive state/site below —
  // otherwise re-deriving on every keystroke would wipe out manually-typed
  // "Other" site names.
  const selfInitiatedRef = useRef(false);

  function emitSiteNameChange(v: string | null) {
    selfInitiatedRef.current = true;
    onSiteNameChange(v);
  }

  // Re-sync State/Site/manual-text whenever siteName changes from OUTSIDE
  // this component (e.g. the "Try a sample" dropdown on the Inspection form).
  useEffect(() => {
    if (selfInitiatedRef.current) {
      selfInitiatedRef.current = false;
      return;
    }
    const { state, site } = parseSiteFromValue(siteName);
    setSelectedState(state);
    setSelectedSite(site);
    if (site && site !== OTHER && !MANGROVE_RESERVES.find((r) => r.name === site)) {
      setManualSite(site);
    } else if (!site) {
      setManualSite("");
    }
  }, [siteName]);

  const reservesForState = selectedState ? getReservesForState(selectedState) : [];
  const showOther = selectedSite === OTHER;

  // Fly map to state bounds when state changes
  useEffect(() => {
    if (!selectedState) return;
    const cfg = getStateConfig(selectedState);
    if (cfg) {
      mapRef.current?.flyTo({ lat: cfg.centre[1], lng: cfg.centre[0], bounds: cfg.bounds });
    }
  }, [selectedState]);

  // Fly map to reserve centroid when site is selected
  useEffect(() => {
    if (!selectedSite || selectedSite === OTHER) return;
    const reserve = MANGROVE_RESERVES.find((r) => r.name === selectedSite);
    if (!reserve) return;
    mapRef.current?.flyTo({ lat: reserve.lat, lng: reserve.lng, zoom: 14 });
    if (!coordinates) {
      const formatted = `${reserve.lat.toFixed(5)}, ${reserve.lng.toFixed(5)}`;
      onCoordinatesChange(formatted);
      setCoordsLatLng({ lat: reserve.lat, lng: reserve.lng });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSite]);

  // ── Handlers ────────────────────────────────────────────────────────────────

  function handleStateChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const state = e.target.value;
    setSelectedState(state);
    setSelectedSite(""); // reset site
    setManualSite("");
    emitSiteNameChange(null);
  }

  function handleSiteChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const site = e.target.value;
    setSelectedSite(site);
    if (site === OTHER) {
      emitSiteNameChange(manualSite || null);
    } else if (site) {
      emitSiteNameChange(site);
    } else {
      emitSiteNameChange(null);
    }
  }

  function handleManualSiteChange(e: React.ChangeEvent<HTMLInputElement>) {
    const v = e.target.value;
    setManualSite(v);
    emitSiteNameChange(v || null);
  }

  function handleCoordinatesChange(raw: string, latLng: LatLng | null) {
    onCoordinatesChange(raw || null);
    setCoordsLatLng(latLng);
  }

  // ── Shared select styles ───────────────────────────────────────────────────

  const selectStyle: React.CSSProperties = {
    ...getInputStyles(false),
    appearance: "none" as const,
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236B7280' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`,
    backgroundRepeat: "no-repeat",
    backgroundPosition: "calc(100% - 12px) center",
    paddingRight: "32px",
    cursor: "pointer",
  };

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-4">
      {/* Section header */}
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center justify-between pb-3"
        style={{ borderBottom: "1px solid #E5E7EB" }}
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4" style={{ color: "#374151" }} aria-hidden="true" />
          <h2
            style={{
              fontSize: "11px",
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              color: "#374151",
            }}
          >
            Site &amp; Plot Context
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="px-2.5 py-1"
            style={{
              borderRadius: "6px",
              backgroundColor: "#F3F4F6",
              border: "1px solid #D1D5DB",
              fontSize: "11px",
              fontWeight: 600,
              color: "#6B7280",
            }}
          >
            OPTIONAL
          </span>
          {isOpen ? (
            <ChevronUp className="h-4 w-4" style={{ color: "#6B7280" }} />
          ) : (
            <ChevronDown className="h-4 w-4" style={{ color: "#6B7280" }} />
          )}
        </div>
      </button>

      {isOpen && (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {/* Row 1: State + Site */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* State */}
            <div>
              <label
                htmlFor="field-state"
                className="block mb-1.5"
                style={{ fontSize: "13px", fontWeight: 500, color: "#374151" }}
              >
                State
              </label>
              <select
                id="field-state"
                value={selectedState}
                onChange={handleStateChange}
                onFocus={handleInputFocus}
                onBlur={(e) => handleInputBlur(e, false)}
                style={selectStyle}
              >
                <option value="">Select state…</option>
                {MY_STATES.map((s) => (
                  <option key={s.name} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Site / Reserve */}
            <div>
              <label
                htmlFor="field-site_name"
                className="block mb-1.5"
                style={{ fontSize: "13px", fontWeight: 500, color: "#374151" }}
              >
                Site / Reserve
              </label>
              {selectedState && reservesForState.length > 0 ? (
                <select
                  id="field-site_name"
                  value={selectedSite}
                  onChange={handleSiteChange}
                  onFocus={handleInputFocus}
                  onBlur={(e) => handleInputBlur(e, false)}
                  style={selectStyle}
                >
                  <option value="">Select site…</option>
                  {reservesForState.map((r) => (
                    <option key={r.id} value={r.name}>
                      {r.name}
                    </option>
                  ))}
                  <option value={OTHER}>{OTHER}</option>
                </select>
              ) : (
                <input
                  id="field-site_name"
                  type="text"
                  placeholder={selectedState ? "No known sites — type manually" : "e.g., Tanjung Piai"}
                  value={selectedSite === OTHER ? manualSite : (siteName ?? "")}
                  onChange={(e) => {
                    const v = e.target.value;
                    setManualSite(v);
                    setSelectedSite(v ? OTHER : "");
                    emitSiteNameChange(v || null);
                  }}
                  onFocus={handleInputFocus}
                  onBlur={(e) => handleInputBlur(e as React.FocusEvent<HTMLInputElement>, false)}
                  style={getInputStyles(false)}
                />
              )}
            </div>
          </div>

          {/* Manual site name input (when "Other" selected) */}
          {showOther && reservesForState.length > 0 && (
            <div>
              <label
                htmlFor="field-site_manual"
                className="block mb-1.5"
                style={{ fontSize: "13px", fontWeight: 500, color: "#374151" }}
              >
                Site name (manual)
              </label>
              <input
                id="field-site_manual"
                type="text"
                placeholder="Type site or reserve name"
                value={manualSite}
                onChange={handleManualSiteChange}
                onFocus={handleInputFocus}
                onBlur={(e) => handleInputBlur(e, false)}
                style={getInputStyles(false)}
              />
            </div>
          )}

          {/* Row 2: Plot / Transect */}
          <div>
            <label
              htmlFor="field-plot_code"
              className="block mb-1.5"
              style={{ fontSize: "13px", fontWeight: 500, color: "#374151" }}
            >
              Plot / Transect
            </label>
            <input
              id="field-plot_code"
              type="text"
              placeholder="e.g., T2-P5"
              value={plotCode ?? ""}
              onChange={(e) => onPlotCodeChange(e.target.value || null)}
              onFocus={handleInputFocus}
              onBlur={(e) => handleInputBlur(e, false)}
              style={getInputStyles(false)}
            />
          </div>

          {/* GPS + Map */}
          <MapPicker
            ref={mapRef}
            value={coordinates ?? ""}
            onChange={handleCoordinatesChange}
          />

          {/* Warning: pin far from selected site */}
          {coordsLatLng && selectedSite && selectedSite !== OTHER && (() => {
            const reserve = MANGROVE_RESERVES.find((r) => r.name === selectedSite);
            if (!reserve) return null;
            const dLat = coordsLatLng.lat - reserve.lat;
            const dLng = coordsLatLng.lng - reserve.lng;
            const dist = Math.sqrt(dLat * dLat + dLng * dLng) * 111; // rough km
            if (dist < 30) return null;
            return (
              <p style={{ fontSize: "12px", color: "#B45309", display: "flex", alignItems: "center", gap: "5px" }}>
                <span>⚠️</span>
                Pin is ~{Math.round(dist)} km from {reserve.name}. Double-check coordinates.
              </p>
            );
          })()}
        </div>
      )}
    </div>
  );
}
