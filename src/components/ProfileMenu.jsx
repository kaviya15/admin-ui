// src/components/ProfileMenu.jsx
import React, { useState, useRef, useEffect } from "react";
import "./style.css";
export default function ProfileMenu({ onLogout }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef();

  // close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="profile-menu" ref={menuRef}>
      {/* Avatar */}
      <div className="profile-avatar" onClick={() => setOpen((prev) => !prev)}>
        <span>👤</span> {/* Replace with image or initials later */}
      </div>

      {/* Dropdown */}
      {open && (
        <div className="profile-dropdown">
          <button onClick={onLogout}>Logout</button>
        </div>
      )}
    </div>
  );
}
