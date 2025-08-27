import React from "react";
import IssueDetail from "./IssueDetail";
// import "./admin.css";

export default function RightPanel({ issueId }) {
  return (
    <div className="inbox-right">
      {!issueId ? (
        <div className="empty-state">
          <div className="empty-state__icon">💬</div>
          <div className="empty-state__title">No issue selected</div>
          <div className="empty-state__subtitle">
            Pick an issue from the list to view details.
          </div>
        </div>
      ) : (
        <IssueDetail issueId={issueId} />
      )}
    </div>
  );
}
