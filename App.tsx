import React, { useState, useEffect } from "react";
import { LoginForm } from "./components/LoginForm";
import { StudentDashboard } from "./components/StudentDashboard";
import { FacultyDashboard } from "./components/FacultyDashboard";
import { AdminDashboard } from "./components/AdminDashboard";
import { ContactPage } from "./components/ContactPage";
import { Navigation } from "./components/Navigation";
import {
  supabase,
  checkSupabaseConnection,
} from "./utils/supabase/client";
import { projectId } from "./utils/supabase/info";
import {
  mockLogin,
  mockSignup,
  mockGetSession,
  mockLogout,
  clearAllData,
} from "./utils/mockAuth";

export default function App() {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [currentPage, setCurrentPage] = useState("dashboard");
  const [loading, setLoading] = useState(true);
  const [useMockMode, setUseMockMode] = useState(true); // Always use mock mode

  useEffect(() => {
    // Clear all previous data on first load
    const hasInitialized = sessionStorage.getItem(
      "app_initialized",
    );
    if (!hasInitialized) {
      clearAllData();
      sessionStorage.setItem("app_initialized", "true");
    }

    // Check for existing session in mock mode
    const checkSession = async () => {
      try {
        const mockUser = mockGetSession();
        if (mockUser) {
          setUser(mockUser);
          setUserRole(mockUser.role);
        }
      } catch (error) {
        console.error("Session check error:", error);
      } finally {
        setLoading(false);
      }
    };

    checkSession();
  }, []);

  const fetchUserRole = async (
    userId: string,
    accessToken: string,
  ) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server/user-role/${userId}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
        },
      );

      if (response.ok) {
        const data = await response.json();
        setUserRole(data.role);
      }
    } catch (error) {
      console.error("Error fetching user role:", error);
    }
  };

  const handleLogin = async (
    email: string,
    password: string,
  ) => {
    try {
      // Use mock authentication
      const result = await mockLogin(email, password);

      if (result.success && result.user) {
        setUser(result.user);
        setUserRole(result.user.role);
        return { success: true };
      } else {
        return {
          success: false,
          error: result.error || "Login failed",
        };
      }
    } catch (error) {
      console.error("Login error:", error);
      return {
        success: false,
        error:
          error.message || "Login failed. Please try again.",
      };
    }
  };

  const handleSignup = async (
    email: string,
    password: string,
    role: string,
    name: string,
  ) => {
    try {
      // Basic email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        throw new Error("Please enter a valid email address");
      }

      // Password validation
      if (password.length < 6) {
        throw new Error(
          "Password must be at least 6 characters long",
        );
      }

      // Use mock authentication
      const result = await mockSignup(
        email,
        password,
        role as "student" | "faculty" | "admin",
        name,
      );

      if (result.success && result.user) {
        setUser(result.user);
        setUserRole(result.user.role);
        return { success: true };
      } else {
        return {
          success: false,
          error: result.error || "Signup failed",
        };
      }
    } catch (error) {
      console.error("Signup error:", error);
      return {
        success: false,
        error:
          error.message ||
          "An unexpected error occurred. Please try again.",
      };
    }
  };

  const handleLogout = async () => {
    mockLogout();
    setUser(null);
    setUserRole(null);
    setCurrentPage("dashboard");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-black">
        <LoginForm
          onLogin={handleLogin}
          onSignup={handleSignup}
        />
      </div>
    );
  }

  const renderDashboard = () => {
    switch (userRole) {
      case "student":
        return <StudentDashboard user={user} />;
      case "faculty":
        return <FacultyDashboard user={user} />;
      case "admin":
        return <AdminDashboard user={user} />;
      default:
        return (
          <div className="text-white p-8">
            <h2 className="text-2xl mb-4">Access Pending</h2>
            <p>
              Your account is being reviewed. Please contact
              support if you need assistance.
            </p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <Navigation
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        userRole={userRole}
        onLogout={handleLogout}
      />

      <main className="container mx-auto px-4 py-8">
        {currentPage === "dashboard" && renderDashboard()}
        {currentPage === "contact" && <ContactPage />}
      </main>
    </div>
  );
}