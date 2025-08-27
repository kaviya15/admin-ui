// src/components/conversations/ConversationsPage.jsx
import React from "react";
import { Outlet } from "react-router-dom";
import ConversationList from "./ConversationList";
import "./convo.css";

export default function ConversationsPage() {
  return (
    <div className="conversations-container">
      <ConversationList />
      <div className="thread-area">
        <Outlet />
      </div>
    </div>
  );
}
