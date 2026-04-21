// src/App.js
import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { PageProvider } from "./context/PageContext";
import AuthPage from "./pages/AuthPage";
import AdminPage from "./pages/AdminPage";
import ViewPage from "./pages/ViewPage";
import HomePage from "./pages/HomePage";

function PrivateRoute({ children }) {
  const { currentUser } = useAuth();
  return currentUser ? children : <Navigate to="/auth" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Auth (login/signup) */}
          <Route path="/auth" element={<AuthPage />} />

          {/* Tool Selector Home Page */}
          <Route
            path="/"
            element={
              <PrivateRoute>
                <HomePage />
              </PrivateRoute>
            }
          />

          {/* Admin dashboard – requires login */}
          <Route
            path="/admin"
            element={
              <PrivateRoute>
                <PageProvider>
                  <AdminPage />
                </PageProvider>
              </PrivateRoute>
            }
          />

          {/* Public read-only client view */}
          <Route 
            path="/view/:pageId" 
            element={
              <PageProvider>
                <ViewPage />
              </PageProvider>
            } 
          />

          {/* Default redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
