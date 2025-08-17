// IssueComposer.jsx
import React, { useState } from "react";
import CreateIssue from "./CreateIssue"; // refactored to be "form-only"
import MapComponent from "./MapComponent"; // emits polygon + centroid

export default function IssueComposer() {
  const [affectedArea, setAffectedArea] = useState(null); // GeoJSON (Feature or FC)
  const [centroid, setCentroid] = useState(null); // { lat, lng } or null

  return (
    <div style={styles.page}>
      <div style={styles.left}>
        <CreateIssue centroid={centroid} affectedArea={affectedArea} />
      </div>
      <div style={styles.right}>
        <MapComponent
          // Optional: load a saved polygon
          initialArea={affectedArea}
          // onChange fires on create/edit; onSave fires on toolbar "Save GeoJSON"
          onChange={({ geojson, centroid }) => {
            setAffectedArea(geojson || null);
            setCentroid(centroid || null);
          }}
          onSave={(gj) => {
            // keep local copy when user clicks "Save GeoJSON"
            setAffectedArea(gj || null);
          }}
          height="80vh"
          zoom={12}
        />
      </div>
    </div>
  );
}

const styles = {
  page: {
    display: "grid",
    gridTemplateColumns: "minmax(360px, 520px) 1fr",
    gap: 16,
    padding: 16,
    height: "100%",
    boxSizing: "border-box",
  },
  left: {
    background: "#fff",
    border: "1px solid #eee",
    borderRadius: 12,
    padding: 16,
    overflow: "auto",
  },
  right: {
    background: "#fff",
    border: "1px solid #eee",
    borderRadius: 12,
    padding: 8,
    overflow: "hidden",
  },
};
