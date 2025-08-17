// ChatWidget.jsx
import React, { useMemo, useRef, useEffect, useState } from "react";
import { X, ChatDots } from "react-bootstrap-icons";

/**
 * Props:
 * - issueId: string | null
 * - historyByIssue: { [issueId: string]: Array<{ id, sender, text, ts }> }
 * - onSend: (issueId: string, text: string) => void
 * - externalLink?: string (optional link under the launcher)
 */
export default function ChatWidget({
  issueId,
  historyByIssue,
  onSend,
  externalLink,
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const listRef = useRef(null);

  const messages = useMemo(
    () => (issueId && historyByIssue?.[issueId]) || [],
    [issueId, historyByIssue]
  );

  // auto-scroll to bottom on open/new message
  useEffect(() => {
    if (!open) return;
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [open, messages.length]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!issueId || !draft.trim()) return;
    onSend(issueId, draft.trim());
    setDraft("");
  };

  return (
    <>
      {/* Launcher button */}
      <div
        style={{
          position: "fixed",
          right: 20,
          bottom: 20,
          zIndex: 1100,
          textAlign: "right",
        }}
      >
        {externalLink && (
          <div className="mb-1">
            <a
              href={externalLink}
              target="_blank"
              rel="noreferrer"
              className="small"
            >
              Open full chat
            </a>
          </div>
        )}
        <button
          id="chat-launcher"
          className="btn btn-primary d-flex align-items-center gap-2"
          onClick={() => setOpen((v) => !v)}
          disabled={!issueId}
          title={issueId ? "Open chat" : "Select an issue to chat"}
        >
          <ChatDots />
          Chat
        </button>
      </div>

      {/* Drawer */}
      <div
        id="chat-drawer"
        style={{
          position: "fixed",
          right: 20,
          bottom: 90,
          width: 360,
          maxWidth: "92vw",
          height: open ? 460 : 0,
          overflow: "hidden",
          borderRadius: 12,
          boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
          background: "#fff",
          transition: "height 0.25s ease-in-out",
          zIndex: 1100,
          border: open ? "1px solid #e5e7eb" : "none",
        }}
        aria-hidden={!open}
      >
        {/* Header */}
        <div
          className="d-flex align-items-center justify-content-between px-3"
          style={{
            height: 48,
            borderBottom: "1px solid #f0f0f0",
            background: "#fff",
          }}
        >
          <strong className="small mb-0">
            {issueId ? `Issue Chat • ${issueId.slice(-6)}` : "Issue Chat"}
          </strong>
          <button
            className="btn btn-sm btn-light"
            onClick={() => setOpen(false)}
            aria-label="Close chat"
            title="Close"
          >
            <X />
          </button>
        </div>

        {/* History */}
        <div
          ref={listRef}
          className="p-3"
          style={{ height: 330, overflowY: "auto", background: "#fafafa" }}
        >
          {!issueId ? (
            <div className="text-center text-secondary small mt-5">
              Select an issue from the list to start chatting.
            </div>
          ) : messages.length === 0 ? (
            <div className="text-center text-secondary small mt-5">
              No messages yet. Start the conversation!
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className={`d-flex mb-2 ${
                  m.sender === "me"
                    ? "justify-content-end"
                    : "justify-content-start"
                }`}
              >
                <div
                  className={`px-2 py-1 rounded ${
                    m.sender === "me" ? "bg-primary text-white" : "bg-light"
                  }`}
                  style={{ maxWidth: "80%" }}
                >
                  <div className="small">{m.text}</div>
                  <div className="text-muted small" style={{ opacity: 0.8 }}>
                    {new Date(m.ts).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Composer */}
        <form
          onSubmit={handleSend}
          className="d-flex gap-2 p-2 border-top bg-white"
        >
          <input
            id="chat-input"
            className="form-control"
            placeholder={issueId ? "Type a message…" : "Select an issue…"}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            disabled={!issueId}
          />
          <button
            className="btn btn-primary"
            type="submit"
            disabled={!issueId || !draft.trim()}
          >
            Send
          </button>
        </form>
      </div>
    </>
  );
}
