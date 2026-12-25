import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import InstructorCourses from "./pages/InstructorCourses";
import InstructorAssignments from "./pages/InstructorAssignments";
import InstructorSubmissions from "./pages/InstructorSubmissions";
import StudentCourses from "./pages/StudentCourses";
import StudentAssignments from "./pages/StudentAssignments";
import StudentAssignmentDetail from "./pages/StudentAssignmentDetail";
import StudentSubmissions from "./pages/StudentSubmissions";
import StudentPeerReviews from "./pages/StudentPeerReviews";
import AdminTeachers from "./pages/AdminTeachers";
import AdminStudents from "./pages/AdminStudents";
import InstructorUsers from "./pages/InstructorUsers";

import "bootstrap/dist/css/bootstrap.min.css";
import "./App.css";

function ProtectedRoute({ children, role }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (role && user.role !== role) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to="/" replace /> : <Login />}
      />

      <Route
        path="/register"
        element={user ? <Navigate to="/" replace /> : <Register />}
      />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      {/* Admin Routes */}

      <Route
        path="/admin/teachers"
        element={
          <ProtectedRoute role="admin">
            <AdminTeachers />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/students"
        element={
          <ProtectedRoute role="admin">
            <AdminStudents />
          </ProtectedRoute>
        }
      />

      {/* Instructor Routes */}

      <Route
        path="/instructor/courses"
        element={
          <ProtectedRoute role="instructor">
            <InstructorCourses />
          </ProtectedRoute>
        }
      />

      <Route
        path="/instructor/assignments"
        element={
          <ProtectedRoute role="instructor">
            <InstructorAssignments />
          </ProtectedRoute>
        }
      />

      <Route
        path="/instructor/submissions"
        element={
          <ProtectedRoute role="instructor">
            <InstructorSubmissions />
          </ProtectedRoute>
        }
      />

      <Route
        path="/instructor/users"
        element={
          <ProtectedRoute role="instructor">
            <InstructorUsers />
          </ProtectedRoute>
        }
      />

      {/* Student Routes */}

      <Route
        path="/student/courses"
        element={
          <ProtectedRoute role="student">
            <StudentCourses />
          </ProtectedRoute>
        }
      />

      <Route
        path="/student/courses/:courseId/assignments"
        element={
          <ProtectedRoute role="student">
            <StudentAssignments />
          </ProtectedRoute>
        }
      />

      <Route
        path="/student/assignments/:assignmentId"
        element={
          <ProtectedRoute role="student">
            <StudentAssignmentDetail />
          </ProtectedRoute>
        }
      />

      <Route
        path="/student/submissions"
        element={
          <ProtectedRoute role="student">
            <StudentSubmissions />
          </ProtectedRoute>
        }
      />

      <Route
        path="/student/peer-reviews"
        element={
          <ProtectedRoute role="student">
            <StudentPeerReviews />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
