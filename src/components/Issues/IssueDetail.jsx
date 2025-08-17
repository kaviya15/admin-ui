import React, { useEffect, useState } from "react";
import StatusModal from "./StatusUpdate";
import "./admin.css";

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

/**
 * Props:
 *  - issue?: object
 *  - issue._id?: string
 *  - onStatusChange?: (newStatus, id) => void
 */
export default function IssueDetail({ issueProp, onStatusChange }) {
  const [issue, setIssue] = useState(issueProp || null);
  const [loading, setLoading] = useState(!issueProp);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      // alert("world");
      setLoading(true);
      setError(null);
      console.log("url", issue);
      try {
        const res = await fetch(`${API_BASE}/msg/${issue._id}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const payload = await res.json();
        const data = payload?.data?.[0] || {};
        const normalized = {
          _id: data._id || data.id || issue._id,
          title: data.title || data.subject || "Untitled issue",
          shortDescription:
            data.shortDescription || data.summary || data.short_desc || "",
          fullDescription:
            data.fullDescription || data.description || data.body || "",
          coverImageUrl: data.coverImageUrl || data.image || data.cover || null,
          status: data.status || "Open",
          location_name: data.location_name || "",
          history: data.history || [],
          createdAt: data.createdAt,
          updatedAt:
            data.updatedAt ||
            data.updated_at ||
            data.ts ||
            data.timestamp ||
            data.createdAt,
        };
        setIssue(normalized);
      } catch (e) {
        if (e.name !== "AbortError")
          setError(e.message || "Failed to load issue");
      } finally {
        setLoading(false);
      }
    })();

    return () => controller.abort();
  }, []);


  useEffect(() => {
    console.log("pop",issueProp)
    if (issueProp) {
      setIssue(issueProp);
      console.log(issue, "issue----");
      return;
    }
    // if (!issueProp._id) return;
  }, []);

  if (loading) return <div className="p-3 text-secondary">Loading…</div>;
  if (error) return <div className="p-3 text-danger">Error: {error}</div>;
  if (!issueProp) return null;

  const badgeClass =
    issueProp.status === "Open"
      ? "badge-status danger"
      : issue.status === "In Progress"
      ? "badge-status warning"
      : "badge-status success";

  const handleSubmitUpdate = async (update) => {
    // optimistic UI
    setIssue((prev) => ({
      ...prev,
      status: update.status,
      history: [...(prev.history || []), update],
      updatedAt: update.timestamp,
    }));
    onStatusChange?.(update.status, issue._id);

    // TODO: persist to backend
    // await fetch(`/api/issues/${issue._id}/updates`, {
    //   method: "POST",
    //   headers: { "Content-Type": "application/json" },
    //   body: JSON.stringify(update),
    // });
  };

  return (
    <div className="issue-detail">
      {/* Header */}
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

      {/* Body */}
      <div className="issue-detail__body">
        {issue.coverImageUrl ? (
          <img
            src={issue.coverImageUrl}
            alt={issue.title}
            className="issue-detail__cover"
          />
        ) : null}

        {issue.shortDescription ? (
          <p className="issue-detail__short text-secondary">
            {issue.shortDescription}
          </p>
        ) : null}

        {issue.fullDescription ? (
          <>
            <hr />
            <div className="issue-detail__content">{issue.fullDescription}</div>
          </>
        ) : null}
      </div>

      {/* Modal */}
      <StatusModal
        open={showModal}
        onClose={() => setShowModal(false)}
        initialStatus={issue.status}
        history={issue.history || []}
        onSubmit={handleSubmitUpdate}
      />
    </div>
  );
}
