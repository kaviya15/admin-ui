import React, { useEffect, useRef, useState } from "react";
import "./admin.css";

/**
 * StatusModal
 * -----------
 * Props:
 * - open: boolean
 * - onClose: () => void
 * - issueId: string (required)
 * - adminId: string (required)
 */
export default function StatusModal({ open, onClose, issueId, adminId }) {
  const [status, setStatus] = useState("Open");
  const [note, setNote] = useState("");
  const [history, setHistory] = useState([]);
  const dialogRef = useRef(null);

  const API_BASE = "http://localhost:5001/api/status"; // adjust to your backend URL

  // Fetch history when modal opens
  useEffect(() => {
    if (open && issueId) {
      fetch(`${API_BASE}/issue/${issueId}`)
        .then((res) => res.json())
        .then(setHistory)
        .catch((err) => console.error("Failed to load status history", err));
      setStatus("Open");
      setNote("");
    }
  }, [open, issueId]);

  // Close on ESC
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose?.();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const save = async () => {
    const trimmed = note.trim();
    if (!trimmed) {
      alert("Please add an update note.");
      return;
    }

    try {
      // POST to backend
      const res = await fetch(`${API_BASE}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          issueId,
          adminId,
          stage: status,
          infoText: trimmed,
        }),
      });

      if (!res.ok) throw new Error("Failed to save status");
      const saved = await res.json();

      // Refresh timeline
      const updated = await fetch(`${API_BASE}/issue/${issueId}`).then((r) =>
        r.json()
      );
      setHistory(updated);

      onClose?.();
    } catch (err) {
      console.error(err);
      alert("Could not save status update.");
    }
  };

  const badgeClass =
    status === "Open"
      ? "badge-status danger"
      : status === "In Progress"
      ? "badge-status warning"
      : "badge-status success";

  return (
    <div className="cc-modal" role="dialog" aria-modal="true">
      <div className="cc-modal__backdrop" onClick={onClose} />
      <div className="cc-modal__dialog" ref={dialogRef}>
        <div className="cc-modal__header">
          <div className="d-flex align-items-center gap-2">
            <span className="fw-semibold">Update status</span>
            <span className={badgeClass}>{status}</span>
          </div>
          <button
            className="btn btn-sm btn-outline-secondary"
            onClick={onClose}
          >
            Close
          </button>
        </div>

        <div className="cc-modal__body">
          <div className="mb-3">
            <label className="form-label small text-muted">Status</label>
            <select
              className="form-select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="Open">Open</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>

          <div className="mb-3">
            <label className="form-label small text-muted">
              Information message
            </label>
            <textarea
              className="form-control"
              rows={4}
              placeholder="e.g., Council member visiting site tomorrow; road crew scheduled at 9am"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          {history?.length > 0 && (
            <div className="status-timeline">
              <div className="fw-semibold mb-2">Previous updates</div>
              <ul className="list-unstyled m-0">
                {[...history].reverse().map((h, i) => (
                  <li key={i} className="timeline-item">
                    <div className="timeline-dot" />
                    <div className="timeline-content">
                      <div className="d-flex justify-content-between">
                        <span className="small fw-semibold">{h.stage}</span>
                        <small className="text-secondary">
                          {new Date(h.createdAt).toLocaleString()}
                        </small>
                      </div>
                      <div className="text-secondary small mt-1">
                        {h.infoText}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="cc-modal__footer">
          <button className="btn btn-light" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={save}>
            Save update
          </button>
        </div>
      </div>
    </div>
  );
}
