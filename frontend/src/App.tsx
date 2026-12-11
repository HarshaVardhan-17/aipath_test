/**
 * AIPath — Main App Router
 * Routes, navigation, and authentication guards.
 */
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuthStore } from './stores/authStore';
import { Navigation } from './components/layout/Navigation';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { LandingPage } from './pages/Landing';
import { LoginPage } from './pages/Auth/Login';
import { RegisterPage } from './pages/Auth/Register';
import { DashboardPage } from './pages/Dashboard';
import { LearningPathPage } from './pages/LearningPath';
import { CourseDetailPage } from './pages/CourseDetail';
import { TutorPage } from './pages/Tutor';
import { ExperimentsPage } from './pages/Experiments';
import { RoadmapPage } from './pages/Roadmap';
import { ExplorePage } from './pages/Explore';
import { ProfilePage } from './pages/Profile';
import { CodingLabPage } from './pages/CodingLab';
import { ProjectsPage } from './pages/Projects';

function AppLoader() {
  const { loadUser, token } = useAuthStore();
  useEffect(() => {
    if (token) loadUser();
  }, [token, loadUser]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <AppLoader />
      <Navigation />
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        {/* Learning — public browse, protected content */}
        <Route path="/learn" element={<ProtectedRoute><LearningPathPage /></ProtectedRoute>} />
        <Route path="/learn/:courseId" element={<ProtectedRoute><CourseDetailPage /></ProtectedRoute>} />
        {/* Protected app routes */}
        <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="/tutor" element={<ProtectedRoute><TutorPage /></ProtectedRoute>} />
        <Route path="/experiments" element={<ProtectedRoute><ExperimentsPage /></ProtectedRoute>} />
        <Route path="/roadmap" element={<ProtectedRoute><RoadmapPage /></ProtectedRoute>} />
        <Route path="/explore" element={<ProtectedRoute><ExplorePage /></ProtectedRoute>} />
        <Route path="/lab" element={<ProtectedRoute><CodingLabPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/projects" element={<ProtectedRoute><ProjectsPage /></ProtectedRoute>} />
        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
