import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import HomePage from "../pages/public/HomePage";
import AdminLogin from "../pages/admin/AdminLogin";
import AdminDashboard from "../pages/admin/AdminDashboard";
import ProtectedRoute from "../components/ProtectedRoute";
import AdminLayout from "../layouts/AdminLayout";

import ProjectsPage from "../pages/admin/ProjectsPage";
import ProfilePage from "../pages/admin/ProfilePage";
import SkillsPage from "../pages/admin/SkillsPage";
import ExperiencePage from "../pages/admin/ExperiencePage";
import EducationPage from "../pages/admin/EducationPage";
import CertificatesPage from "../pages/admin/CertificatesPage";
import MediaLibraryPage from "../pages/admin/MediaLibraryPage";
import MessagesPage from "../pages/admin/MessagesPage";
import AnalyticsPage from "../pages/admin/AnalyticsPage";
import ViewHistoryPage from "../pages/admin/ViewHistoryPage";
import ActivityLogsPage from "../pages/admin/ActivityLogsPage";
import SettingsPage from "../pages/admin/SettingsPage";
import MusicLibraryPage from "../pages/admin/MusicLibraryPage";

import PortfolioAnalytics from "../components/PortfolioAnalytics";

import { ThemeProvider } from "../contexts/ThemeContext";
import { ExperienceProvider } from "../contexts/ExperienceContext";

export default function AppRouter() {
  return (
    <BrowserRouter>
      <PortfolioAnalytics />

      <Routes>
        {/* Public portfolio */}
        <Route
          path="/"
          element={
            <ThemeProvider>
              <ExperienceProvider>
                <HomePage />
              </ExperienceProvider>
            </ThemeProvider>
          }
        />

        {/* Admin login */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Protected admin workspace */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />

          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="view-history" element={<ViewHistoryPage />} />

          <Route path="projects" element={<ProjectsPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="skills" element={<SkillsPage />} />
          <Route path="experience" element={<ExperiencePage />} />
          <Route path="education" element={<EducationPage />} />
          <Route path="certificates" element={<CertificatesPage />} />

          <Route path="media" element={<MediaLibraryPage />} />
          <Route path="messages" element={<MessagesPage />} />
          <Route path="activity" element={<ActivityLogsPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="music" element={<MusicLibraryPage />} />
        </Route>

        {/* Unknown routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
