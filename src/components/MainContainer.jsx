import React, { useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import LeftSidebar from "./LeftSidebar";
import IssueComponent from "./Issues/IssueComponent";
import IssueComposer from "./createIssue/IssueComposer"

export default function MainContainer() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <BrowserRouter>
      <div className="container-fluid" style={{ overflowX: "hidden" }}>
        <LeftSidebar open={sidebarOpen} setOpen={setSidebarOpen} />
        <div
          className="row"
          style={{
            transition: "transform 0.3s ease-in-out",
            transform: sidebarOpen ? "translateX(250px)" : "translateX(0)",
          }}
        >
          <Routes>
            <Route path="/" element={<IssueComponent />} />
            <Route path="/issues/:id" element={<IssueComponent />} />
            <Route path="/create-issue" element={<IssueComposer />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}
