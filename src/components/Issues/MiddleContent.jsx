import React, { useEffect, useMemo, useState } from "react";
// import "./admin.css";

function formatWhen(iso) {
  const d = new Date(iso);
  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();

  return sameDay
    ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString([], { day: "2-digit", month: "short" });
}

export default function MiddleContent({ onSelect, selectedId }) {
  const [issues, setIssues] = useState([]);
  const [countyId, setCountyid] = useState(5);
  useEffect(() => {
    if (!countyId) return;

    fetch(`http://localhost:5001/api/message/issues/county/${countyId}`)
      .then((res) => res.json())
      .then((data) => setIssues(data.issues))
      .catch((err) => console.error("Failed to fetch issues:", err));
  }, [countyId]);

  const sorted = useMemo(
    () =>
      [...issues].sort(
        (a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt)
      ),
    [issues]
  );

  const statusClass = (s) =>
    s === "Open"
      ? "badge-status danger"
      : s === "In Progress"
      ? "badge-status warning"
      : "badge-status success";

  return (
    <div className="inbox-sidebar">
      <div className="inbox-sidebar__header">Issues</div>
      <div className="inbox-sidebar__list">
        {sorted.map((it) => (
          <button
            key={it._id}
            className={`issue-item ${selectedId === it._id ? "is-active" : ""}`}
            onClick={() => onSelect?.(it)}
            title={it.shortDescription}
          >
            <div className="issue-item__avatar">
              {it.type?.slice(0, 1) || it.title.slice(0, 1)}
            </div>
            <div className="issue-item__body">
              <div className="issue-item__row">
                <div className="issue-item__title">{it.title}</div>
                <div className="issue-item__time">
                  {new Date(it.updatedAt).toLocaleDateString()}
                </div>
              </div>
              <div className="issue-item__row">
                <div className="issue-item__subtitle text-truncate">
                  {it.shortDescription}
                </div>
                <span className={statusClass(it.status)}>{it.status}</span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
