import { Navigate, Route, Routes } from "react-router-dom";
import AppShell from "./components/AppShell";
import ProjectWorkspaceLayout from "./components/ProjectWorkspaceLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardPage from "./pages/DashboardPage";
import LoginPage from "./pages/LoginPage";
import ProjectChatPage from "./pages/ProjectChatPage";
import ProjectMembersPage from "./pages/ProjectMembersPage";
import ProjectOverviewPage from "./pages/ProjectOverviewPage";
import ProjectsPage from "./pages/ProjectsPage";
import RegisterPage from "./pages/RegisterPage";

const App = () => (
  <Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/register" element={<RegisterPage />} />
    <Route
      path="/"
      element={
        <ProtectedRoute>
          <AppShell />
        </ProtectedRoute>
      }
    >
      <Route index element={<DashboardPage />} />
      <Route path="projects" element={<ProjectsPage />} />
      <Route path="projects/:projectId" element={<ProjectWorkspaceLayout />}>
        <Route index element={<ProjectOverviewPage />} />
        <Route path="chat" element={<ProjectChatPage />} />
        <Route path="members" element={<ProjectMembersPage />} />
      </Route>
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default App;
