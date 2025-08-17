import React, { useMemo, useState } from "react";
import "./admin.css";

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
  // sample data; replace with API data when ready
  const [issues] = useState(() => [
    {
      _id: "687f820c19a99445d991f5ca",
      title: "Road blockage near junction",
      shortDescription:
        "There is a road block that is getting worse due to maintenance.",
      updatedAt: "2025-07-22T12:18:37.207Z",
      coverImageUrl:
        "https://cityconnectimages.s3.eu-north-1.amazonaws.com/4d8e3962-770b-493e-b3da-e8325da5ade3_image%202%20-%20Copy.jpg",
      location_name: "Mayo",
      status: "Open",
      type: "Road",
    },
    {
      _id: "687f819d19a99445d991f5c6",
      title: "Traffic light malfunction",
      shortDescription:
        "Signal stuck on red; long queues forming at peak hours.",
      updatedAt: "2025-07-22T08:18:37.207Z",
      coverImageUrl:
        "https://cityconnectimages.s3.eu-north-1.amazonaws.com/4d8e3962-770b-493e-b3da-e8325da5ade3_image%202%20-%20Copy.jpg",
      location_name: "Mayo",
      status: "In Progress",
      type: "Signal",
    },
    {
      _id: "687f819d19a99445d991f5c7",
      title: "Potholes reported on Main St",
      shortDescription:
        "Multiple potholes causing slow traffic and risk for bikes.",
      updatedAt: "2025-07-21T10:18:37.207Z",
      coverImageUrl:
        "https://cityconnectimages.s3.eu-north-1.amazonaws.com/4d8e3962-770b-493e-b3da-e8325da5ade3_image%202%20-%20Copy.jpg",
      location_name: "Mayo",
      status: "Resolved",
      type: "Maintenance",
    },
  ]);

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
                  {formatWhen(it.updatedAt)}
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
