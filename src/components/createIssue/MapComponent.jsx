// MapComponent.jsx (adds onChange events + centroid)
import React, { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "@geoman-io/leaflet-geoman-free";
import "@geoman-io/leaflet-geoman-free/dist/leaflet-geoman.css";
import * as turf from "@turf/turf";

// Dublin default
const DUBLIN_CENTER = [53.3498, -6.2603];

export default function MapComponent({
  initialArea,
  onSave,
  onChange, // NEW: ({ geojson, centroid }) => void
  height = "60vh",
  center = DUBLIN_CENTER,
  zoom = 12,
}) {
  const mapRef = useRef(null);
  const activeLayerRef = useRef(null);
  const [stats, setStats] = useState({ areaKm2: 0, vertices: 0 });
  const [exportJson, setExportJson] = useState("");

  const computeCentroid = (gj) => {
    try {
      const center = turf.centerOfMass(gj);
      const [lng, lat] = center.geometry.coordinates;
      return { lat, lng };
    } catch {
      return null;
    }
  };

  const pushChange = () => {
    if (!activeLayerRef.current) {
      onChange && onChange({ geojson: null, centroid: null });
      return;
    }
    const gj = activeLayerRef.current.toGeoJSON();
    const centroid = computeCentroid(gj);
    onChange && onChange({ geojson: gj, centroid });
  };

  const handleSave = () => {
    if (!activeLayerRef.current) return;
    const gj = activeLayerRef.current.toGeoJSON();
    setExportJson(JSON.stringify(gj, null, 2));
    onSave && onSave(gj);
    // also push change
    pushChange();
  };

  const handleClear = () => {
    const map = mapRef.current;
    if (map && activeLayerRef.current) {
      map.removeLayer(activeLayerRef.current);
      activeLayerRef.current = null;
      setStats({ areaKm2: 0, vertices: 0 });
      setExportJson("");
      onChange && onChange({ geojson: null, centroid: null });
    }
  };

  const handleZoomDublin = () => {
    if (!mapRef.current) return;
    mapRef.current.flyTo(DUBLIN_CENTER, 12, { duration: 0.8 });
  };

  return (
    <div style={{ position: "relative", width: "100%" }}>
      <MapContainer
        whenCreated={(m) => (mapRef.current = m)}
        center={center}
        zoom={zoom}
        style={{ height, width: "100%", borderRadius: 12, overflow: "hidden" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <GeomanSetup
          initialArea={initialArea}
          activeLayerRef={activeLayerRef}
          setStats={setStats}
          onChange={pushChange} // NEW: notify parent on create/edit
        />
      </MapContainer>

      {/* Floating toolbar */}
      <div style={toolbarStyle}>
        <button onClick={handleSave} style={btnStyle} title="Export GeoJSON">
          Save GeoJSON
        </button>
        <button
          onClick={handleClear}
          style={{ ...btnStyle, background: "#f8d7da", borderColor: "#f5c2c7" }}
          title="Remove polygon"
        >
          Clear
        </button>
        <button
          onClick={handleZoomDublin}
          style={btnStyle}
          title="Zoom to Dublin"
        >
          Dublin
        </button>
        <div style={statCardStyle}>
          <div>
            <strong>Area:</strong> {stats.areaKm2.toLocaleString()} km²
          </div>
          <div>
            <strong>Vertices:</strong> {stats.vertices}
          </div>
        </div>
      </div>

      {/* Export panel */}
      {exportJson && (
        <div style={exportBox}>
          <div style={exportHeader}>
            <strong>Exported GeoJSON</strong>
            <button
              onClick={() => navigator.clipboard.writeText(exportJson)}
              style={{ ...btnStyle, padding: "6px 10px" }}
            >
              Copy
            </button>
          </div>
          <textarea value={exportJson} readOnly style={exportTextarea} />
        </div>
      )}
    </div>
  );
}

function GeomanSetup({ initialArea, activeLayerRef, setStats, onChange }) {
  const map = useMap();

  useEffect(() => {
    map.pm.addControls({
      position: "topleft",
      drawCircle: false,
      drawMarker: false,
      drawPolyline: false,
      drawRectangle: false,
      drawCircleMarker: false,
      drawPolygon: true,
      editMode: true,
      dragMode: false,
      cutPolygon: false,
      removalMode: true,
    });

    map.pm.setGlobalOptions({
      allowSelfIntersection: false,
      snappable: true,
      snapDistance: 15,
      templineStyle: { dashArray: [4, 4] },
      hintlineStyle: { dashArray: [4, 4] },
    });

    const styleActive = (layer) => {
      if (layer && layer.setStyle) {
        layer.setStyle({
          color: "#d33",
          fillColor: "#f66",
          fillOpacity: 0.2,
          weight: 2,
        });
      }
    };

    const updateStats = (layer) => {
      if (!layer) return;
      const gj = layer.toGeoJSON();
      let areaM2 = 0;
      let vertices = 0;
      try {
        areaM2 = turf.area(gj);
      } catch {}
      try {
        const coords = L.GeoJSON.coordsToLatLngs(layer.getLatLngs());
        const flatten = (arr) =>
          arr.reduce(
            (a, v) => (Array.isArray(v) ? a.concat(flatten(v)) : a.concat(v)),
            []
          );
        vertices = flatten(coords).length;
      } catch {}
      setStats({ areaKm2: +(areaM2 / 1_000_000).toFixed(3), vertices });
    };

    const setSingleActiveLayer = (layer) => {
      if (activeLayerRef.current) {
        map.removeLayer(activeLayerRef.current);
      }
      activeLayerRef.current = layer;
      styleActive(layer);
      updateStats(layer);
      try {
        map.fitBounds(layer.getBounds(), { padding: [20, 20] });
      } catch {}
      onChange && onChange(); // notify parent
    };

    // Load initial GeoJSON if provided
    if (initialArea) {
      const loaded = L.geoJSON(initialArea, {
        style: {
          color: "#d33",
          fillColor: "#f66",
          fillOpacity: 0.2,
          weight: 2,
        },
      });
      loaded.eachLayer((layer) => {
        const latlngs = layer.getLatLngs();
        const editable = L.polygon(latlngs).addTo(map);
        setSingleActiveLayer(editable);
      });
    }

    const onCreate = (e) => {
      if (e.shape !== "Polygon") return;
      setSingleActiveLayer(e.layer);
    };
    const onRemove = () => {
      activeLayerRef.current = null;
      setStats({ areaKm2: 0, vertices: 0 });
      onChange && onChange(); // clears in parent
    };
    const onEdit = () => {
      if (activeLayerRef.current) updateStats(activeLayerRef.current);
      onChange && onChange();
    };

    map.on("pm:create", onCreate);
    map.on("pm:remove", onRemove);
    map.on("pm:edit", onEdit);

    return () => {
      map.off("pm:create", onCreate);
      map.off("pm:remove", onRemove);
      map.off("pm:edit", onEdit);
    };
  }, [map, initialArea, activeLayerRef, setStats, onChange]);

  return null;
}

// --- styles
const toolbarStyle = {
  position: "absolute",
  top: 12,
  right: 12,
  display: "flex",
  flexDirection: "column",
  gap: 8,
  zIndex: 1000,
};
const btnStyle = {
  background: "#fff",
  border: "1px solid #e5e7eb",
  borderRadius: 8,
  padding: "8px 12px",
  boxShadow: "0 1px 2px rgba(0,0,0,0.06)",
  cursor: "pointer",
};
const statCardStyle = {
  background: "#ffffff",
  border: "1px solid #e5e7eb",
  borderRadius: 8,
  padding: 10,
  boxShadow: "0 1px 2px rgba(0,0,0,0.06)",
  minWidth: 180,
  fontSize: 14,
};
const exportBox = {
  position: "relative",
  marginTop: 12,
  background: "#f8fafc",
  border: "1px solid #e5e7eb",
  borderRadius: 10,
  padding: 12,
};
const exportHeader = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: 6,
};
const exportTextarea = {
  width: "100%",
  height: 180,
  fontFamily:
    'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
  fontSize: 12,
};
