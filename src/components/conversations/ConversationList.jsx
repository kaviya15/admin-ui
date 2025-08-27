// src/components/ConversationList.jsx
import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

const API_BASE = "http://localhost:5001/api/conversation";

export default function ConversationList() {
  const { id } = useParams();
  const [conversations, setConversations] = useState([]);

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const res = await fetch(API_BASE);
        const data = await res.json();

        // Sort by updatedAt (latest first)
        const sorted = data.sort(
          (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
        );

        setConversations(sorted);
      } catch (err) {
        console.error("Error fetching conversations:", err);
      }
    };

    fetchConversations();
  }, []);

  return (
    <div className="inbox-list">
      {conversations.map((conv) => {
        const lastMsg = conv.messages?.[conv.messages.length - 1];
        const time = lastMsg
          ? new Date(lastMsg.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })
          : null;

        return (
          <Link
            key={conv._id}
            to={`/conversations/${conv._id}`}
            className={`inbox-item ${id === conv._id ? "active" : ""}`}
          >
            <div className="inbox-row">
              <h4>{conv.issueId?.title || "Untitled Issue"}</h4>
              {time && <span className="inbox-time">{time}</span>}
            </div>

            {lastMsg ? (
              <p>
                <span className="inbox-sender">
                  {lastMsg.senderType === "admin"
                    ? "Admin"
                    : lastMsg.senderName || "User"}
                  :
                </span>{" "}
                {lastMsg.message}
              </p>
            ) : (
              <p className="text-muted">No messages yet</p>
            )}
          </Link>
        );
      })}
    </div>
  );
}
