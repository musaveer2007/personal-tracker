import { useEffect } from 'react';
import { createBrowserRouter, RouterProvider, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';

import { Home } from './pages/Home';
import { Overview as CommandCenter } from './pages/Overview';
import { Today } from './pages/Today';
import { Workout } from './pages/Workout';
import { Running } from './pages/Running';
import { Nutrition } from './pages/Nutrition';
import { Water } from './pages/Water';
import { Body } from './pages/Body';
import { Recovery } from './pages/Recovery';
import { Skincare } from './pages/Skincare';
import { CalendarView } from './pages/CalendarView';
import { Settings } from './pages/Settings';
import { AuthPage } from './pages/AuthPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { useAuthStore } from './lib/auth';
import { isSupabaseConfigured } from './lib/supabase';
import { initializeProfileSync, useRootStore } from './data/store';
import { Loader2 } from 'lucide-react';

function ProtectedRoute({ children, allowUnonboarded = false }: { children: React.ReactNode, allowUnonboarded?: boolean }) {
  const { isAuthenticated, isLoading, user } = useAuthStore();
  const location = useLocation();
  const isOnboarded = useRootStore(state => {
    const id = state.currentProfileId;
    return id && state.profiles[id]?.isOnboarded;
  });
  
  // Check if we are trying to access Musaveer's local profile
  const match = location.pathname.match(/^\/profile\/([^/]+)/);
  const isDemoProfile = match && match[1] === 'musaveer';

  if (!isSupabaseConfigured) {
    if (match && match[1] !== 'musaveer') {
      return <Navigate to={location.pathname.replace(`/profile/${match[1]}`, '/profile/musaveer')} replace />;
    }
    return <>{children}</>;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  // Allow unauthenticated access ONLY to demo profiles
  if (!isAuthenticated || !user) {
    if (isDemoProfile) {
      return <>{children}</>;
    }
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }
  
  if (!allowUnonboarded && !isOnboarded) {
    // Don't redirect demo profiles to onboarding
    if (isDemoProfile) return <>{children}</>;
    return <Navigate to="/onboarding" replace />;
  }

  return <>{children}</>;
}

function AppShellWrapper() {
  const { user } = useAuthStore();
  
  // Profile sync is now handled in App.tsx

  // Prevent users from accessing other profiles by URL tweaking
  // We force them to use their own profile ID based on auth
  const navigate = useNavigate();
  const location = useLocation();
  
  useEffect(() => {
    if (!isSupabaseConfigured) {
      if (useRootStore.getState().currentProfileId !== 'musaveer') {
        useRootStore.getState().switchProfile('musaveer');
      }
      return;
    }
    if (user?.id) {
      const match = location.pathname.match(/^\/profile\/([^/]+)/);
      if (match && match[1] !== user.id && match[1] !== 'demo') {
         // Replace with their true ID
         navigate(location.pathname.replace(`/profile/${match[1]}`, `/profile/${user.id}`), { replace: true });
      }
    }
  }, [location, user, navigate]);

  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<Navigate to="command-center" replace />} />
        <Route path="command-center" element={<CommandCenter />} />
        <Route path="today" element={<Today />} />
        <Route path="workout" element={<Workout />} />
        <Route path="running" element={<Running />} />
        <Route path="nutrition" element={<Nutrition />} />
        <Route path="water" element={<Water />} />
        <Route path="body" element={<Body />} />
        <Route path="recovery" element={<Recovery />} />
        <Route path="skincare" element={<Skincare />} />
        <Route path="calendar" element={<CalendarView />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="command-center" replace />} />
      </Routes>
    </AppShell>
  );
}

function DirectRouteRedirect() {
  const location = useLocation();
  const { user } = useAuthStore();
  const currentProfileId = useRootStore(state => state.currentProfileId);
  const targetId = user?.id || currentProfileId || 'musaveer';
  const subPath = location.pathname.replace(/^\//, '');
  return <Navigate to={`/profile/${targetId}/${subPath}`} replace />;
}

const router = createBrowserRouter([
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "/auth",
    element: isSupabaseConfigured ? <AuthPage /> : <Navigate to="/" replace />,
  },
  {
    path: "/onboarding",
    element: isSupabaseConfigured ? (
      <ProtectedRoute allowUnonboarded={true}>
        <OnboardingPage />
      </ProtectedRoute>
    ) : (
      <Navigate to="/" replace />
    ),
  },
  {
    path: "/profile/:profileId/*",
    element: (
      <ProtectedRoute>
        <AppShellWrapper />
      </ProtectedRoute>
    ),
  },
  { path: "/settings", element: <DirectRouteRedirect /> },
  // Top-level direct shortcuts / link compatibility
  { path: "/today", element: <DirectRouteRedirect /> },
  { path: "/command-center", element: <DirectRouteRedirect /> },
  { path: "/workout", element: <DirectRouteRedirect /> },
  { path: "/running", element: <DirectRouteRedirect /> },
  { path: "/nutrition", element: <DirectRouteRedirect /> },
  { path: "/water", element: <DirectRouteRedirect /> },
  { path: "/body", element: <DirectRouteRedirect /> },
  { path: "/recovery", element: <DirectRouteRedirect /> },
  { path: "/skincare", element: <DirectRouteRedirect /> },
  { path: "/calendar", element: <DirectRouteRedirect /> },
  { path: "*", element: <Navigate to="/" replace /> }
]);

function App() {
  const initializeAuth = useAuthStore(state => state.initializeAuth);
  const user = useAuthStore(state => state.user);
  
  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  useEffect(() => {
    if (user?.id) {
      initializeProfileSync(user.id);
    }
  }, [user?.id]);

  return <RouterProvider router={router} />;
}

export default App;
