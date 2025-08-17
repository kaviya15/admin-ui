// MainContainer.jsx (only the parts that changed)
import React, { useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import LeftSidebar from "./LeftSidebar";
import IssueComponent from "./Issues/IssueComponent";
import IssueComposer from "./createIssue/IssueComposer";

export default function MainContainer() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeView, setActiveView] = useState("issues");
  

  const handleNavigate = (view) => {
    setActiveView(view);
    setSidebarOpen(false);
    // if (view !== "issues") setSelectedIssue(null);
  };

  return (
    <div className="container-fluid" style={{ overflowX: "hidden" }}>
      <LeftSidebar
        open={sidebarOpen}
        setOpen={setSidebarOpen}
        onNavigate={handleNavigate}
      />

      <div
        className="row"
        style={{
          transition: "transform 0.3s ease-in-out",
          transform: sidebarOpen ? "translateX(250px)" : "translateX(0)",
        }}
      >
        {activeView === "issues" && (
          <>
            <IssueComponent/>
          </>
        )}

        {/* {activeView === "issues" && (
          <>
            <div className="col-md-4">
              <MiddleContent onSelect={setSelectedIssue} />
            </div>
            <div className="col-md-5">
              <RightPanel selectedIssue={selectedIssue} />
            </div>
          </>
        )} */}

        {activeView === "create-issue" && (
          <>
            <IssueComposer />;
          </>
        )}
      </div>
    </div>
  );
}
