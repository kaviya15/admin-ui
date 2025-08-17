import React, { useEffect, useState } from "react";
import StatusModal from "./StatusUpdate";
import "./admin.css";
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
          coverImageUrl: data.coverImageUrl || null,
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
        {issue.coverImageUrl && (
          <img
            src={issue.coverImageUrl}
            alt={issue.title}
            className="issue-detail__cover"
          />
        )}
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
      </div>
      <StatusModal
        open={showModal}
        onClose={() => setShowModal(false)}
        initialStatus={issue.status}
        history={issue.history || []}
        onSubmit={(update) => {
          setIssue((prev) => ({
            ...prev,
            status: update.status,
            history: [...(prev.history || []), update],
            updatedAt: update.timestamp,
          }));
          onStatusChange?.(update.status, issue._id);
        }}
      />
      <CommentSection messageId={issue._id} />
    </div>
  );
}
