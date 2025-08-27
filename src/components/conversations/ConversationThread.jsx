// src/components/conversations/ConversationThread.jsx
import React, { useEffect, useState, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { io } from "socket.io-client";

const SOCKET_URL = "http://localhost:5001";
const API_BASE = "http://localhost:5001/api/conversation";
const socket = io(SOCKET_URL, { transports: ["websocket"] });

export default function ConversationThread() {
  const { id } = useParams(); // conversationId
  const [conversation, setConversation] = useState(null);
  const [input, setInput] = useState("");
  const [currentAdminId] = useState("68a1a1d7d91299871b53843b"); // TODO: real admin id
  const messagesEndRef = useRef(null);

  // Fetch conversation
  useEffect(() => {
    if (!id) return;

    fetch(`${API_BASE}/${id}`)
      .then((res) => res.json())
      .then((conv) => {
        setConversation(conv);
        socket.emit("conversation:join", conv._id);
      })
      .catch((err) => console.error("Error fetching conversation:", err));

    socket.on("message:new", (msg) => {
      if (msg.conversationId === id) {
        setConversation((prev) => ({
          ...prev,
          messages: [...(prev?.messages || []), msg],
        }));
      }
    });

    return () => {
      socket.emit("conversation:leave", id);
      socket.off("message:new");
    };
  }, [id]);

  // Send message
  const sendMessage = () => {
    if (!input.trim()) return;

    socket.emit("message:send", {
      conversationId: id,
      senderId: currentAdminId,
      senderType: "admin",
      message: input,
    });

    setInput("");
  };

  if (!conversation) {
    return <div className="empty-chat">Select a conversation</div>;
  }

  return (
    <div className="conversation-thread">
      {/* Header */}
      <div className="thread-header">
        <div>
          <h3>{conversation.issueId?.title}</h3>
          <p>Status: {conversation.issueId?.status}</p>
        </div>
        <Link
          to={`/issues/${conversation.issueId?._id}`}
          className="view-issue-link"
        >
          View Full Issue →
        </Link>
      </div>

      {/* Messages */}
      <div className="messages">
        {conversation.messages.map((m, i) => {
          const isMe = m.senderId === currentAdminId;
          const prev = conversation.messages[i - 1];
          const isSameSender = prev && prev.senderId === m.senderId;

          return (
            <div
              key={i}
              className={`msg-block ${
                isMe ? "msg-admin-block" : "msg-user-block"
              }`}
            >
              {/* Show sender name only if first message in group */}
              {!isSameSender && (
                <div className="sender-name">
                  {isMe ? "You" : m.senderName || m.senderType}
                </div>
              )}
              <div
                className={`bubble ${isMe ? "bubble-admin" : "bubble-user"}`}
              >
                <span>{m.message}</span>
                <div className="timestamp">
                  {new Date(m.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="input-box">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Write a reply..."
        />
        <button onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
}
