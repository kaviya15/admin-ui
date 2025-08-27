import React, { useEffect, useState } from "react";
import StatusModal from "./StatusUpdate";
// import "./admin.css";
import CommentSection from "./Comment";

const API_BASE = "http://localhost:5001/api/message";

function formatWhen(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleString([], {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function IssueDetail({ issueId, onStatusChange }) {
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [currentAdminId, setcurrentAdminId] = useState(false);
  useEffect(() => {
    if (!issueId) return;

    const controller = new AbortController();
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${API_BASE}/msg/${issueId}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const payload = await res.json();
        const data = payload?.data?.[0] || {};
        setIssue({
          _id: data._id || issueId,
          title: data.title || "Untitled issue",
          shortDescription: data.shortDescription || "",
          fullDescription: data.fullDescription || "",
          mediaUrls: data.mediaUrls || null,
          status: data.status || "Open",
          location_name: data.location_name || "",
          history: data.history || [],
          createdAt: data.createdAt,
          updatedAt: data.updatedAt || data.createdAt,
        });
      } catch (e) {
        if (e.name !== "AbortError") setError(e.message);
      } finally {
        setLoading(false);
      }
    })();

    return () => controller.abort();
  }, [issueId]);

  if (loading) return <div className="p-3 text-secondary">Loading…</div>;
  if (error) return <div className="p-3 text-danger">Error: {error}</div>;
  if (!issue) return null;

  const badgeClass =
    issue.status === "Open"
      ? "badge-status danger"
      : issue.status === "In Progress"
      ? "badge-status warning"
      : "badge-status success";

  return (
    <div className="issue-detail">
      <div className="issue-detail__header">
        <div>
          <div className="issue-detail__title">{issue.title}</div>
          <div className="issue-detail__meta">
            {issue.location_name ? <span>{issue.location_name} · </span> : null}
            <span>{formatWhen(issue.updatedAt)}</span>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2">
          <span className={badgeClass}>{issue.status}</span>
          <button
            className="btn btn-sm btn-primary"
            onClick={() => setShowModal(true)}
          >
            Update status
          </button>
        </div>
      </div>

      <div className="issue-detail__body">
        {/* {issue.mediaUrls?.length > 0 && (
          <div id="mediaCarousel" className="carousel slide mt-3">
            <div className="carousel-inner">
              {issue.mediaUrls.map((url, idx) => (
                <div
                  className={`carousel-item ${idx === 0 ? "active" : ""}`}
                  key={idx}
                >
                  {url.match(/\.(mp4|webm|ogg)$/i) ? (
                    <video controls className="d-block w-100">
                      <source src={url} type="video/mp4" />
                      Your browser does not support video.
                    </video>
                  ) : (
                    <img
                      src={url}
                      className="d-block w-100"
                      alt={`media-${idx}`}
                    />
                  )}
                </div>
              ))}
            </div>
            {issue.mediaUrls.length > 1 && (
              <>
                <button
                  className="carousel-control-prev"
                  type="button"
                  data-bs-target="#mediaCarousel"
                  data-bs-slide="prev"
                >
                  <span className="carousel-control-prev-icon"></span>
                </button>
                <button
                  className="carousel-control-next"
                  type="button"
                  data-bs-target="#mediaCarousel"
                  data-bs-slide="next"
                >
                  <span className="carousel-control-next-icon"></span>
                </button>
              </>
            )}
          </div>
        )} */}

        {issue.shortDescription && (
          <p className="issue-detail__short text-secondary">
            {issue.shortDescription}
          </p>
        )}
        {issue.fullDescription && (
          <>
            <hr />
            <div className="issue-detail__content">{issue.fullDescription}</div>
          </>
        )}

        {issue.mediaUrls?.length > 0 && (
          <div className="media-grid mt-3">
            {issue.mediaUrls.map((url, idx) => (
              <div key={idx} className="media-item">
                {url.match(/\.(mp4|webm|ogg)$/i) ? (
                  <video controls className="media-thumb">
                    <source src={url} type="video/mp4" />
                  </video>
                ) : (
                  <img src={url} className="media-thumb" alt={`media-${idx}`} />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      <StatusModal
        open={showModal}
        onClose={() => setShowModal(false)}
        issueId={issue._id}
        adminId={"68a1a1d7d91299871b53843b" || ""} // supply from logged-in admin context/session
      />

      <CommentSection messageId={issue._id} />
    </div>
  );
}
