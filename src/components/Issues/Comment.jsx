import React, { useEffect, useState } from "react";
// import "./admin.css";

const API_BASE = "http://localhost:5001/api/comments";

export default function CommentSection({ messageId }) {
  const [allComments, setAllComments] = useState([]);
  const [visibleCount, setVisibleCount] = useState(5);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!messageId) return;
    const fetchComments = async () => {
      try {
        const res = await fetch(`${API_BASE}/${messageId}`);
        const data = await res.json();
        setAllComments(data || []);
      } catch (err) {
        console.error("Failed to fetch comments:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchComments();
  }, [messageId]);

  const handleLoadPrevious = () => {
    setVisibleCount((prev) => Math.min(prev + 5, allComments.length));
  };

  const visibleComments = allComments.slice(0, visibleCount);

  if (loading)
    return <div className="p-2 text-secondary">Loading comments…</div>;

  return (
    <>
      <div className="comments-section">
        <div className="comments-header">Comments</div>

        {allComments.length === 0 ? (
          <div className="no-comments">No comments yet</div>
        ) : (
          <ul className="comment-list">
            {allComments.map((c) => (
              <li key={c._id} className="comment-item">
                <div className="comment-header">
                  <span className="comment-author">
                    {c.userId?.name || "User"}
                  </span>
                  <span className="comment-date">
                    {new Date(c.createdAt).toLocaleString([], {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                <div className="comment-body">{c.text}</div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
