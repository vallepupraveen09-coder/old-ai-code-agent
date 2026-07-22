import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from './store/authStore';
import { useThemeStore } from './store/themeStore';
import { ROUTES } from './constants';

// Auth Pages
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';

// Admin Pages
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminProjectsPage } from './pages/admin/AdminProjectsPage';
import { AdminHistoryPage } from './pages/admin/AdminHistoryPage';
import { AdminAnalyticsPage } from './pages/admin/AdminAnalyticsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { AdminProfilePage } from './pages/admin/AdminProfilePage';

// Dashboard Layouts
import { DashboardLayout } from './components/layout/DashboardLayout';
import { AdminLayout } from './components/layout/AdminLayout';

// Dashboard Pages
import { HomePage } from './pages/dashboard/HomePage';
import { GeneratorPage } from './pages/dashboard/GeneratorPage';
import { ProjectsPage } from './pages/dashboard/ProjectsPage';
import { TemplatesPage } from './pages/dashboard/TemplatesPage';
import { HistoryPage } from './pages/dashboard/HistoryPage';
import { ProfilePage } from './pages/dashboard/ProfilePage';
import { SettingsPage } from './pages/dashboard/SettingsPage';
import { NotificationsPage } from './pages/dashboard/NotificationsPage';
import { PromptLibraryPage } from './pages/dashboard/PromptLibraryPage';
import { SavedCodePage } from './pages/dashboard/SavedCodePage';
import { DocumentationPage } from './pages/dashboard/DocumentationPage';

// Error Pages
import { NotFoundPage } from './pages/errors/NotFoundPage';
import { ServerErrorPage } from './pages/errors/ServerErrorPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 30_000,
    },
  },
});

// Protected Route — requires user authentication
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isAdmin = useAuthStore((s) => s.isAdmin);
  if (isAdmin) return <Navigate to={ROUTES.ADMIN_DASHBOARD} replace />;
  if (!isAuthenticated) return <Navigate to={ROUTES.LOGIN} replace />;
  return <>{children}</>;
};

// Admin Route — requires admin authentication
const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const isAdmin = useAuthStore((s) => s.isAdmin);
  if (!isAdmin) return <Navigate to={ROUTES.ADMIN_LOGIN} replace />;
  return <>{children}</>;
};

// Guest Route — redirect if already authenticated
const GuestRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isAdmin = useAuthStore((s) => s.isAdmin);
  if (isAdmin) return <Navigate to={ROUTES.ADMIN_DASHBOARD} replace />;
  if (isAuthenticated) return <Navigate to={ROUTES.DASHBOARD} replace />;
  return <>{children}</>;
};

function App() {
  const initializeAuth = useAuthStore((s) => s.initialize);
  const initializeTheme = useThemeStore((s) => s.initialize);

  useEffect(() => {
    initializeAuth();
    initializeTheme();
  }, [initializeAuth, initializeTheme]);

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* ── Root ───────────────────────────────────── */}
          <Route path="/" element={<Navigate to={ROUTES.LOGIN} replace />} />

          {/* ── Auth (guest only) ──────────────────────── */}
          <Route path={ROUTES.LOGIN} element={<GuestRoute><LoginPage /></GuestRoute>} />
          <Route path={ROUTES.REGISTER} element={<GuestRoute><RegisterPage /></GuestRoute>} />
          <Route path={ROUTES.FORGOT_PASSWORD} element={<GuestRoute><ForgotPasswordPage /></GuestRoute>} />
          <Route path={ROUTES.ADMIN_LOGIN} element={<GuestRoute><AdminLoginPage /></GuestRoute>} />

          {/* ── User Dashboard ─────────────────────────── */}
          <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
            <Route index element={<HomePage />} />
            <Route path="generator" element={<GeneratorPage />} />
            <Route path="projects" element={<ProjectsPage />} />
            <Route path="templates" element={<TemplatesPage />} />
            <Route path="prompt-library" element={<PromptLibraryPage />} />
            <Route path="saved-code" element={<SavedCodePage />} />
            <Route path="history" element={<HistoryPage />} />
            <Route path="documentation" element={<DocumentationPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
          </Route>

          {/* ── Admin Portal ───────────────────────────── */}
          <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
            <Route index element={<Navigate to={ROUTES.ADMIN_DASHBOARD} replace />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="projects" element={<AdminProjectsPage />} />
            <Route path="history" element={<AdminHistoryPage />} />
            <Route path="analytics" element={<AdminAnalyticsPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
            <Route path="profile" element={<AdminProfilePage />} />
          </Route>

          {/* ── Errors ─────────────────────────────────── */}
          <Route path="/500" element={<ServerErrorPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>

        {/* Toast Notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: 'hsl(var(--card))',
              color: 'hsl(var(--card-foreground))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '10px',
              fontSize: '14px',
            },
            success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
