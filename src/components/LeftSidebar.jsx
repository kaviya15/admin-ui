import React from "react";
import { Nav } from "react-bootstrap";
import { List, X } from "react-bootstrap-icons";
import { useNavigate } from "react-router-dom";
import ProfileMenu from "./ProfileMenu";

export default function LeftSidebar({ open, setOpen, onLogout }) {
  const navigate = useNavigate();

  const handleNav = (path) => {
    navigate(path);
    setOpen(false);
  };

  return (
    <>
      {/* Top bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between", // <-- added
          padding: "10px 16px",
          borderBottom: "1px solid #ddd",
          backgroundColor: "#fff",
          position: "sticky",
          top: 0,
          zIndex: 1060,
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <button
            style={{
              background: "none",
              border: "none",
              padding: "4px",
              fontSize: "20px",
              cursor: "pointer",
              marginRight: "10px",
            }}
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <List />
          </button>
          <span style={{ fontSize: "18px", fontWeight: "500" }}>CC Admin</span>
        </div>

        {/* Profile menu */}
        <ProfileMenu onLogout={onLogout} />
      </div>

      {/* Drawer */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: open ? 0 : -250,
          height: "100%",
          width: 250,
          backgroundColor: "#f8f9fa",
          borderRight: "1px solid #ccc",
          transition: "left 0.3s ease-in-out",
          zIndex: 1050,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            padding: "10px 16px",
            borderBottom: "1px solid #ddd",
            backgroundColor: "#fff",
          }}
        >
          <button
            style={{
              background: "none",
              border: "none",
              padding: "4px",
              fontSize: "20px",
              cursor: "pointer",
              marginRight: "10px",
            }}
            onClick={() => setOpen(false)}
            aria-label="Close menu"
          >
            <X />
          </button>
          <strong>Menu</strong>
        </div>

        <Nav className="flex-column p-3">
          <Nav.Link onClick={() => handleNav("/")}>Issues</Nav.Link>
          <Nav.Link onClick={() => handleNav("/create-issue")}>
            Create Issue
          </Nav.Link>
          <Nav.Link onClick={() => handleNav("/conversations")}>
            Conversations
          </Nav.Link>
        </Nav>
      </div>

      {open && (
        <div
          onClick={() => setOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.2)",
            zIndex: 1040,
          }}
        />
      )}
    </>
  );
}
