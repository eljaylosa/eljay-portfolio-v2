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
import ActivityLogsPage from "../pages/admin/ActivityLogsPage";
import SettingsPage from "../pages/admin/SettingsPage";
import MusicLibraryPage from "../pages/admin/MusicLibraryPage";

import PortfolioAnalytics from "../components/PortfolioAnalytics";

import { ThemeProvider } from "../contexts/ThemeContext";

import { ExperienceProvider } from "../contexts/ExperienceContext";

// function ComingSoon({ title }) {
//   return (
//     <div className="py-16">
//       <p className="text-[10px] uppercase tracking-[0.25em] text-zinc-600">
//         ELJAY STUDIO / CMS
//       </p>
//       <h1 className="mt-4 text-3xl font-semibold">{title}</h1>
//       <p className="mt-3 text-sm text-zinc-500">
//         This workspace section is being prepared. Its functionality will be
//         implemented in the next development steps.
//       </p>
//     </div>
//   );
// }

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
