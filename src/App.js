import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import MainContainer from "./components/MainContainer";
import AdminLogin from "./components/Authentication/AdminLogin";
import AdminRegister from "./components/Authentication/AdminRegister";
import IssueComponent from "./components/Issues/IssueComponent";
import IssueComposer from "./components/createIssue/IssueComposer";
import ConversationList from "./components/conversations/ConversationList";

import ConversationsPage from "./components/conversations/ConversationsPage";
import ConversationThread from "./components/conversations/ConversationThread";

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (token) setIsLoggedIn(true);
  }, []);

  const handleLogin = (credentials) => {
    localStorage.setItem("adminToken", "dummyToken123");
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    setIsLoggedIn(false);
  };

  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route
          path="/login"
          element={
            isLoggedIn ? (
              <Navigate to="/" replace />
            ) : (
              <AdminLogin onLogin={handleLogin} />
            )
          }
        />
        <Route path="/register" element={<AdminRegister />} />

        {/* Protected routes */}
        <Route
          path="/"
          element={
            isLoggedIn ? (
              <MainContainer onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        >
          {/* Nested routes inside MainContainer */}
          <Route path="/" element={<IssueComponent />} />
          <Route path="issues/:id" element={<IssueComponent />} />
          <Route path="create-issue" element={<IssueComposer />} />
          <Route path="conversations" element={<ConversationsPage />}>
            <Route path=":id" element={<ConversationThread />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
