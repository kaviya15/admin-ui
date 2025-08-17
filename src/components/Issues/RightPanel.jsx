import React from "react";
import IssueDetail from "./IssueDetail";
import "./admin.css";

export default function RightPanel({ selectedIssue, onStatusChange }) {
  return (
    <div className="inbox-right">
      {!selectedIssue ? (
        <div className="empty-state">
          <div className="empty-state__icon">💬</div>
          <div className="empty-state__title">No issue selected</div>
          <div className="empty-state__subtitle">
            Pick an issue from the list to view details.
          </div>
        </div>
      ) : (
        <IssueDetail
          issueProp={selectedIssue}
          onStatusChange={onStatusChange}
        />
      )}
    </div>
  );
}
