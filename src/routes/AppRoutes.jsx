import { Navigate, Route, Routes } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import ForgotPasswordPage from "../pages/auth/ForgotPasswordPage";
import LoginPage from "../pages/auth/LoginPage";
import ResetPasswordPage from "../pages/auth/ResetPasswordPage";
import DashboardPage from "../pages/dashboard/DashboardPage";
import EmployeeDetailPage from "../pages/employees/EmployeeDetailPage";
import EmployeeListPage from "../pages/employees/EmployeeListPage";
import ProfilePage from "../pages/profile/ProfilePage";
import AvailabilityPage from "../pages/availability/AvailabilityPage";
import AssignmentIndexPage from "../pages/assignments/AssignmentIndexPage";
import ProjectAssignmentsPage from "../pages/assignments/ProjectAssignmentsPage";
import ProjectDetailPage from "../pages/projects/ProjectDetailPage";
import ProjectListPage from "../pages/projects/ProjectListPage";
import ProjectRecommendationsPage from "../pages/recommendations/ProjectRecommendationsPage";
import RecommendationDetailPage from "../pages/recommendations/RecommendationDetailPage";
import RecommendationIndexPage from "../pages/recommendations/RecommendationIndexPage";
import SkillListPage from "../pages/skills/SkillListPage";
import UserListPage from "../pages/users/UserListPage";
import WorkloadPage from "../pages/workload/WorkloadPage";
import ProtectedRoute from "./ProtectedRoute";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/projects" element={<ProjectListPage />} />
          <Route path="/projects/:id" element={<ProjectDetailPage />} />
          <Route path="/projects/:id/recommendations" element={<ProjectRecommendationsPage />} />
          <Route path="/projects/:id/assignments" element={<ProjectAssignmentsPage />} />
          <Route path="/recommendations" element={<RecommendationIndexPage />} />
          <Route path="/recommendations/:id" element={<RecommendationDetailPage />} />
          <Route path="/assignments" element={<AssignmentIndexPage />} />
          <Route path="/employees" element={<EmployeeListPage />} />
          <Route path="/employees/:id" element={<EmployeeDetailPage />} />
          <Route path="/availability" element={<AvailabilityPage />} />
          <Route path="/workload" element={<WorkloadPage />} />
          <Route path="/skills" element={<SkillListPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route element={<ProtectedRoute roles={["Admin"]} />}>
            <Route path="/users" element={<UserListPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
