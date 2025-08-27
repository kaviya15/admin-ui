// components/layout/MainContainer.jsx
import React, { useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import LeftSidebar from "./LeftSidebar";
import ProfileMenu from "./ProfileMenu";
import { Outlet } from "react-router-dom";
import "./style.css"
export default function MainContainer({ onLogout }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="container-fluid" style={{ overflowX: "hidden" }}>
      {/* Topbar */}
   
      {/* Sidebar + Content */}
      <LeftSidebar open={sidebarOpen} setOpen={setSidebarOpen} />
      <div
        className="row"
        style={{
          transition: "transform 0.3s ease-in-out",
          transform: sidebarOpen ? "translateX(250px)" : "translateX(0)",
        }}
      >
        <Outlet />
      </div>
    </div>
  );
}
