// CreateIssue.jsx (Form-only version with styled media uploader + Emergency Alert)
import React, { useMemo, useRef, useState, useCallback } from "react";
import axios from "axios";

const DEFAULT_TAGS = ["Pothole", "Littering", "Broken Light"];
const MAX_FILES = 8; // tweak as you like
const MAX_FILE_MB = 25; // per file limit

const API_BASE =
  import.meta?.env?.VITE_BACKEND_URL ||
  process.env.REACT_APP_BACKEND_URL ||
  "http://localhost:5001";

export default function CreateIssue({ centroid, affectedArea }) {
  // Form fields
  const [title, setTitle] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");

  // Tags (multi-select)
  const [availableTags, setAvailableTags] = useState(DEFAULT_TAGS);
  const [selectedTags, setSelectedTags] = useState([]);
  const [customTag, setCustomTag] = useState("");

  const addCustomTag = () => {
    const t = customTag.trim();
    if (!t) return;
    if (!availableTags.includes(t)) setAvailableTags((prev) => [...prev, t]);
    if (!selectedTags.includes(t)) setSelectedTags((prev) => [...prev, t]);
    setCustomTag("");
  };
  const toggleTag = (tag) =>
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );

  // --- Emergency Alert fields ---
  const [emergency, setEmergency] = useState(false);
  const [severity, setSeverity] = useState("high"); // high | medium | low
  const [alertNote, setAlertNote] = useState("");

  // --- Media uploader (images + videos) ---
  const fileInputRef = useRef(null);
  const [mediaFiles, setMediaFiles] = useState([]); // [{file, type: "image"|"video", previewUrl}]
  const [uploaderActive, setUploaderActive] = useState(false);
  const acceptTypes = "image/*,video/*";

  const validateAndBuildItems = (filesList) => {
    const next = [];
    for (const f of filesList) {
      // type check
      if (!f.type.startsWith("image/") && !f.type.startsWith("video/"))
        continue;
      // size check
      if (f.size > MAX_FILE_MB * 1024 * 1024) {
        alert(`File "${f.name}" exceeds ${MAX_FILE_MB} MB and was skipped.`);
        continue;
      }
      next.push({
        file: f,
        type: f.type.startsWith("image/") ? "image" : "video",
        previewUrl: URL.createObjectURL(f),
        name: f.name,
        sizeMB: (f.size / (1024 * 1024)).toFixed(1),
      });
    }
    return next;
  };

  const addFiles = useCallback((fileList) => {
    const items = validateAndBuildItems(fileList);
    setMediaFiles((prev) => {
      const combined = [...prev, ...items];
      if (combined.length > MAX_FILES) {
        alert(
          `You can upload up to ${MAX_FILES} files. Extra files were ignored.`
        );
      }
      return combined.slice(0, MAX_FILES);
    });
  }, []);

  const onPickFiles = (e) => {
    const files = e.target.files;
    if (!files?.length) return;
    addFiles(files);
    // reset <input> so selecting the same file again still triggers change
    e.target.value = "";
  };

  const onDrop = (e) => {
    e.preventDefault();
    setUploaderActive(false);
    const files = e.dataTransfer.files;
    if (!files?.length) return;
    addFiles(files);
  };

  const onDragOver = (e) => {
    e.preventDefault();
    setUploaderActive(true);
  };
  const onDragLeave = () => setUploaderActive(false);

  const removeMedia = (idx) => {
    setMediaFiles((prev) => {
      const copy = [...prev];
      const [removed] = copy.splice(idx, 1);
      // clean up object URL
      try {
        if (removed?.previewUrl) URL.revokeObjectURL(removed.previewUrl);
      } catch {}
      return copy;
    });
  };

  // --- Submit gating ---
  const isSubmitDisabled = useMemo(() => {
    const mustHavePolygon = true; // required by your flow
    const okFields =
      title.trim() && shortDescription.trim() && description.trim();
    const hasPolygon = Boolean(centroid && affectedArea);
    // If emergency is ON, require an alert note for a better message to users
    const emergencyFieldsOK = !emergency || alertNote.trim();
    return !(okFields && hasPolygon && emergencyFieldsOK);
  }, [
    title,
    shortDescription,
    description,
    centroid,
    affectedArea,
    emergency,
    alertNote,
  ]);

  // --- Submit ---
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!centroid || !affectedArea) {
      alert("Please draw the affected area on the map (right side) first.");
      return;
    }
    if (emergency && !alertNote.trim()) {
      alert("Please add a short alert note for emergency notifications.");
      return;
    }

    const formData = new FormData();
    formData.append("title", title.trim());
    formData.append("shortDescription", shortDescription.trim());
    formData.append("fullDescription", description.trim());
    formData.append("tags", selectedTags.join(","));
    // location
    formData.append("lng", String(centroid.lng));
    formData.append("lat", String(centroid.lat));
    // polygon
    formData.append("affectedArea", JSON.stringify(affectedArea));
    // emergency
    formData.append("emergency", String(emergency)); // "true"/"false"
    formData.append("severity", severity);
    formData.append("alertNote", alertNote.trim());

    // media
    mediaFiles.forEach((m, i) => {
      // backend can read "media[]" as array; adjust key if your API expects something else
      formData.append("media[]", m.file, m.name || `media_${i}`);
    });

    try {
      const res = await axios.post(`${API_BASE}/api/message/`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        withCredentials: false,
      });
      console.log("Issue created:", res.data);
      alert("Issue submitted successfully!");

      // reset fields (keep map polygon as-is to allow more reports in same area)
      setTitle("");
      setShortDescription("");
      setDescription("");
      setSelectedTags([]);
      setEmergency(false);
      setSeverity("high");
      setAlertNote("");
      // clear media
      mediaFiles.forEach((m) => {
        try {
          if (m.previewUrl) URL.revokeObjectURL(m.previewUrl);
        } catch {}
      });
      setMediaFiles([]);
    } catch (err) {
      console.error("Submit error:", err);
      alert("Error submitting issue.");
    }
  };

  return (
    <div>
      <h2 style={styles.heading}>Create an Issue</h2>
      <form onSubmit={handleSubmit} style={styles.form}>
        {/* Basic fields */}
        <label style={styles.label}>Title</label>
        <input
          style={styles.input}
          placeholder="Issue title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <label style={styles.label}>Short Description</label>
        <input
          style={styles.input}
          placeholder="Short summary"
          value={shortDescription}
          onChange={(e) => setShortDescription(e.target.value)}
        />

        <label style={styles.label}>Description</label>
        <textarea
          style={styles.textarea}
          placeholder="Describe the issue…"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={6}
        />

        {/* Tags */}
        <label style={styles.label}>Tags</label>
        <div style={{ marginBottom: 8 }}>
          <div style={styles.tagRow}>
            {selectedTags.map((t) => (
              <button
                key={`sel-${t}`}
                type="button"
                onClick={() => toggleTag(t)}
                style={{ ...styles.tag, ...styles.tagSelected }}
                title="Click to remove"
              >
                {t} ×
              </button>
            ))}
          </div>
          <div style={styles.tagRow}>
            {availableTags
              .filter((t) => !selectedTags.includes(t))
              .map((t) => (
                <button
                  key={`avail-${t}`}
                  type="button"
                  onClick={() => toggleTag(t)}
                  style={styles.tag}
                >
                  {t} +
                </button>
              ))}
          </div>
          <div style={styles.customTagRow}>
            <input
              style={{ ...styles.input, flex: 1, marginRight: 8 }}
              placeholder="Add custom tag"
              value={customTag}
              onChange={(e) => setCustomTag(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCustomTag();
                }
              }}
            />
            <button
              type="button"
              onClick={addCustomTag}
              style={styles.primaryOutline}
            >
              Add
            </button>
          </div>
        </div>

        {/* Emergency Alert */}
        <div style={styles.sectionCard}>
          <div style={styles.sectionHeader}>
            <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input
                type="checkbox"
                checked={emergency}
                onChange={(e) => setEmergency(e.target.checked)}
              />
              <span style={{ fontWeight: 600 }}>Notify Emergency Alert?</span>
            </label>
            <span style={styles.badge}>{emergency ? "ON" : "OFF"}</span>
          </div>

          <div
            style={{
              display: emergency ? "grid" : "none",
              gap: 10,
              gridTemplateColumns: "1fr 1fr",
            }}
          >
            <div>
              <label style={styles.subLabel}>Severity</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                style={styles.select}
              >
                <option value="high">High (Immediate)</option>
                <option value="medium">Medium (Same Day)</option>
                <option value="low">Low (Informational)</option>
              </select>
            </div>
            <div style={{ gridColumn: "1 / -1" }}>
              <label style={styles.subLabel}>Alert note (shown to users)</label>
              <input
                style={styles.input}
                placeholder="Short, urgent message e.g., 'Road closed: avoid Main St between 5–7 PM.'"
                value={alertNote}
                onChange={(e) => setAlertNote(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Media Uploader */}
        <label style={styles.label}>Upload images or videos</label>
        <div
          onDrop={onDrop}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          style={{
            ...styles.dropzone,
            ...(uploaderActive ? styles.dropzoneActive : {}),
          }}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
        >
          <div style={{ textAlign: "center" }}>
            <div style={{ fontWeight: 600, marginBottom: 6 }}>
              Drag & drop files here
            </div>
            <div style={{ fontSize: 13, color: "#666", marginBottom: 10 }}>
              or click to browse — up to {MAX_FILES} files, {MAX_FILE_MB} MB
              each
            </div>
            <div style={styles.dropHint}>
              Accepted: Images (JPG/PNG/WebP) & Videos (MP4/WebM)
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept={acceptTypes}
            multiple
            onChange={onPickFiles}
            style={{ display: "none" }}
          />
        </div>

        {mediaFiles.length > 0 && (
          <div style={styles.previewGrid}>
            {mediaFiles.map((m, idx) => (
              <div key={idx} style={styles.previewCard}>
                <div style={styles.previewMediaWrap}>
                  {m.type === "image" ? (
                    <img
                      src={m.previewUrl}
                      alt={m.name}
                      style={styles.previewImg}
                    />
                  ) : (
                    <video
                      src={m.previewUrl}
                      style={styles.previewVideo}
                      controls
                    />
                  )}
                </div>
                <div style={styles.previewMeta}>
                  <div style={styles.previewName} title={m.name}>
                    {m.name}
                  </div>
                  <div style={styles.previewSize}>{m.sizeMB} MB</div>
                </div>
                <button
                  type="button"
                  onClick={() => removeMedia(idx)}
                  style={styles.removeChip}
                  title="Remove"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Read-only location info from map centroid */}
        <div style={{ marginTop: 12, fontSize: 13, color: "#444" }}>
          <strong>Selected area centroid:</strong>{" "}
          {centroid
            ? `(${centroid.lat.toFixed(5)}, ${centroid.lng.toFixed(5)})`
            : "— draw a polygon on the map"}
        </div>

        <button type="submit" style={styles.submit} disabled={isSubmitDisabled}>
          Submit
        </button>
      </form>
    </div>
  );
}

const styles = {
  heading: { textAlign: "center", marginBottom: 18, fontSize: 22 },
  form: { display: "flex", flexDirection: "column", gap: 8 },
  label: { fontSize: 14, color: "#333", marginTop: 12, marginBottom: 6 },
  subLabel: { fontSize: 13, color: "#444", marginBottom: 6 },

  input: {
    padding: "10px 14px",
    borderRadius: 10,
    border: "1px solid #ddd",
    outline: "none",
    fontSize: 16,
    background: "#fff",
  },
  select: {
    padding: "10px 14px",
    borderRadius: 10,
    border: "1px solid #ddd",
    outline: "none",
    fontSize: 15,
    background: "#fff",
    width: "100%",
  },
  textarea: {
    padding: "12px 14px",
    borderRadius: 10,
    border: "1px solid #ddd",
    outline: "none",
    fontSize: 16,
    background: "#fff",
    minHeight: 120,
    resize: "vertical",
  },

  // tags
  tagRow: { display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 8 },
  tag: {
    borderRadius: 20,
    background: "#eee",
    padding: "6px 12px",
    fontSize: 14,
    color: "#333",
    border: "none",
    cursor: "pointer",
  },
  tagSelected: { background: "#333", color: "#fff" },
  customTagRow: { display: "flex", alignItems: "center", marginTop: 6 },
  primaryOutline: {
    border: "1px solid #2196F3",
    background: "#f5faff",
    color: "#2196F3",
    padding: "10px 12px",
    borderRadius: 8,
    cursor: "pointer",
  },

  // emergency section
  sectionCard: {
    marginTop: 12,
    border: "1px solid #e5e7eb",
    background: "#fafbff",
    borderRadius: 12,
    padding: 12,
  },
  sectionHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  badge: {
    fontSize: 12,
    padding: "4px 8px",
    borderRadius: 999,
    background: "#eef2ff",
    border: "1px solid #c7d2fe",
    color: "#4338ca",
    fontWeight: 600,
  },

  // media uploader
  dropzone: {
    border: "2px dashed #cbd5e1",
    background: "#f8fafc",
    borderRadius: 14,
    padding: 18,
    cursor: "pointer",
    transition: "all .2s ease",
  },
  dropzoneActive: {
    borderColor: "#60a5fa",
    background: "#f0f9ff",
  },
  dropHint: { fontSize: 12, color: "#667085" },

  previewGrid: {
    marginTop: 10,
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
    gap: 12,
  },
  previewCard: {
    position: "relative",
    border: "1px solid #e5e7eb",
    background: "#fff",
    borderRadius: 12,
    padding: 8,
    display: "flex",
    flexDirection: "column",
    gap: 6,
    boxShadow: "0 1px 2px rgba(0,0,0,.04)",
  },
  previewMediaWrap: {
    width: "100%",
    aspectRatio: "16 / 10",
    overflow: "hidden",
    borderRadius: 8,
    background: "#f1f5f9",
  },
  previewImg: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    display: "block",
  },
  previewVideo: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    display: "block",
  },
  previewMeta: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  previewName: {
    maxWidth: "75%",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    fontSize: 12,
    color: "#344054",
  },
  previewSize: { fontSize: 11, color: "#6b7280" },
  removeChip: {
    position: "absolute",
    top: 6,
    right: 6,
    border: "1px solid #fecaca",
    background: "#fff1f2",
    color: "#b91c1c",
    borderRadius: 999,
    padding: "4px 8px",
    fontSize: 12,
    cursor: "pointer",
  },

  // misc
  dangerOutline: {
    border: "1px solid #e53935",
    background: "#fff5f5",
    color: "#e53935",
    padding: "10px 12px",
    borderRadius: 8,
    cursor: "pointer",
  },
  submit: {
    marginTop: 20,
    padding: "14px 16px",
    borderRadius: 10,
    border: "none",
    background: "#111827",
    color: "#fff",
    fontWeight: 600,
    fontSize: 16,
    cursor: "pointer",
  },
};
