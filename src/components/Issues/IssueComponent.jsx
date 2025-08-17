import React, { useState, useEffect } from "react";
import MiddleContent from "./MiddleContent";
import RightPanel from "./RightPanel";

export default function IssueComponent() {
  const [selectedIssue, setSelectedIssue] = useState(null);
  useEffect(() => {
    console.log("selected issue", selectedIssue);
  }, [selectedIssue]);
  return (
    <>
      <div className="col-md-4">
        <MiddleContent onSelect={setSelectedIssue} />
      </div>
      <div className="col-md-8">
        <RightPanel selectedIssue={selectedIssue} />
      </div>
    </>
  );
}
