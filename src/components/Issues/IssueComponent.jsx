import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import MiddleContent from "./MiddleContent";
import RightPanel from "./RightPanel";

export default function IssueComponent() {
  const { id } = useParams();
  const navigate = useNavigate();

  return (
    <>
      <div className="col-md-4">
        <MiddleContent
          selectedId={id}
          onSelect={(it) => navigate(`/issues/${it._id}`)}
        />
      </div>
      <div className="col-md-8">
        <RightPanel issueId={id} />
      </div>
    </>
  );
}
