


import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { Loader2 } from "lucide-react";

// --- STUDENT PAGES ---
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/student/Dashboard";
import SubmitWork from "./pages/student/SubmitWork";
import Evaluations from "./pages/student/Evaluations";
import History from "./pages/student/History";
import Profile from "./pages/student/Profile";
import Challenges from "./pages/student/Challenges";
import ChallengeDetail from "./pages/student/ChallengeDetail";

// --- EVALUATOR PANEL PAGES ---
import EvaluatorLayout from "./layouts/EvaluatorLayout";
import EvaluatorDashboard from "./pages/evaluator/EvaluatorDashboard";
import StudentDirectory from "./pages/evaluator/StudentDirectory";
import RubricArchitect from "./pages/evaluator/RubricArchitect";
import ClassAnalytics from "./pages/evaluator/ClassAnalytics";
import PerformanceAI from "./pages/evaluator/PerformanceAI";
import EvaluatorProfile from "./pages/evaluator/EvaluatorProfile";
import EvaluationTerminal from "./pages/evaluator/EvaluationTerminal";
import EvaluatorSettings from "./pages/evaluator/EvaluatorSettings";

// --- ADMIN PANEL PAGES ---
import AdminLayout from "./layouts/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import UserManagement from "./pages/admin/UserManagement";
import ChallengeCRUD from "./pages/admin/ChallengeCRUD";
import SystemReports from "./pages/admin/SystemReports";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminProfile from "./pages/admin/AdminProfile";

import StudentLayout from "./layouts/StudentLayout";
import { useAuth } from "./contexts/AuthContext";


const RoleGuard = ({ children, allowedRoles, redirectTo = "/login" }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-[#020617]">
        <Loader2 className="animate-spin text-indigo-500 mb-4" size={40} />
        <span className="text-[10px] font-black tracking-[0.4em] text-indigo-400 uppercase">
          Verifying Authority...
        </span>
      </div>
    );
  }

  if (!user) return <Navigate to={redirectTo} replace />;

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const homePath = user.role === "admin" ? "/admin/dashboard" : 
                     user.role === "faculty" ? "/faculty/dashboard" : "/dashboard";
    return <Navigate to={homePath} replace />;
  }

  return children;
};

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-white">
        <Loader2 className="animate-spin text-slate-900 mb-4" size={40} />
        <span className="text-[10px] font-black tracking-[0.4em] text-slate-400 uppercase">
          Initializing Engine...
        </span>
      </div>
    );
  }

  return (
    <Router>
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 4000,
          style: {
            borderRadius: "20px",
            background: "#0f172a",
            color: "#fff",
            fontSize: "11px",
            fontWeight: "900",
            textTransform: "uppercase",
            letterSpacing: "0.2em",
            border: "1px solid rgba(255,255,255,0.1)",
            padding: "16px 24px",
          },
        }}
      />

      <Routes>
        {/* 1. PUBLIC ROUTES */}
        <Route path="/" element={<Home />} />
        <Route
          path="/login"
          element={
            !user ? (
              <Login />
            ) : (
              <Navigate 
                to={user.role === "admin" ? "/admin/dashboard" : 
                    user.role === "faculty" ? "/faculty/dashboard" : "/dashboard"} 
                replace 
              />
            )
          }
        />
        <Route
          path="/signup"
          element={!user ? <Signup /> : <Navigate to="/login" replace />}
        />

        {/* 2. ADMIN PANEL */}
        <Route
          path="/admin"
          element={
            <RoleGuard allowedRoles={["admin"]}>
              <AdminLayout>
                <Outlet />
              </AdminLayout>
            </RoleGuard>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="challenges" element={<ChallengeCRUD />} />
          <Route path="reports" element={<SystemReports />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="profile" element={<AdminProfile />} />
        </Route>

        {/* 3. EVALUATOR PANEL */}
        <Route
          path="/faculty"
          element={
            <RoleGuard allowedRoles={["faculty"]}>
              <EvaluatorLayout>
                <Outlet />
              </EvaluatorLayout>
            </RoleGuard>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<EvaluatorDashboard />} />
          <Route path="students" element={<StudentDirectory />} />
          <Route path="rubrics" element={<RubricArchitect />} />
          <Route path="analytics" element={<ClassAnalytics />} />
          <Route path="insights" element={<PerformanceAI />} />
          <Route path="profile" element={<EvaluatorProfile />} />
          <Route path="settings" element={<EvaluatorSettings />} />
          <Route path="evaluate/:submissionId" element={<EvaluationTerminal />} />
        </Route>

       
        <Route
          path="/"
          element={
            <RoleGuard allowedRoles={["student"]}>
              <StudentLayout>
                <Outlet />
              </StudentLayout>
            </RoleGuard>
          }
        >
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="challenges" element={<Challenges />} />
          <Route path="challenges/:id" element={<ChallengeDetail />} />
          <Route path="submit" element={<SubmitWork />} />
          <Route path="evaluations" element={<Evaluations />} />
          <Route path="history" element={<History />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        {/* 5. CATCH-ALL */}
        <Route
          path="*"
          element={
            <Navigate 
              to={user ? (
                user.role === 'admin' ? "/admin/dashboard" : 
                user.role === 'faculty' ? "/faculty/dashboard" : "/dashboard"
              ) : "/login"} 
              replace 
            />
          }
        />
      </Routes>
    </Router>
  );
}

export default App;