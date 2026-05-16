import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ChatProvider } from './context/ChatContext';
import AppErrorBoundary from './components/AppErrorBoundary';
import './styles/index.css';

const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const ChatPage = lazy(() => import('./pages/ChatPage'));

function AppLoader({ message = 'Loading Adda...' }) {
  return (
    <div className="min-h-screen bg-adda-gradient flex items-center justify-center p-6">
      <div className="text-center">
        <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-adda-red/20 border-t-adda-red"></div>
        <p className="text-sm font-medium text-gray-700">{message}</p>
      </div>
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { token, loading } = useAuth();

  if (loading) {
    return <AppLoader message="Checking your session..." />;
  }

  return token ? children : <Navigate to="/login" />;
}

function AppRoutes() {
  const { token, loading } = useAuth();

  if (loading && token) {
    return <AppLoader message="Restoring your account..." />;
  }

  return (
    <Suspense fallback={<AppLoader />}>
      <Routes>
        <Route path="/login" element={!token ? <LoginPage /> : <Navigate to="/chat" />} />
        <Route path="/register" element={!token ? <RegisterPage /> : <Navigate to="/chat" />} />
        <Route
          path="/chat"
          element={
            <ProtectedRoute>
              <ChatPage />
            </ProtectedRoute>
          }
        />
        <Route path="/" element={<Navigate to={token ? '/chat' : '/login'} replace />} />
        <Route path="*" element={<Navigate to={token ? '/chat' : '/login'} replace />} />
      </Routes>
    </Suspense>
  );
}

function App() {
  return (
    <AppErrorBoundary>
      <Router>
        <AuthProvider>
          <ChatProvider>
            <AppRoutes />
          </ChatProvider>
        </AuthProvider>
      </Router>
    </AppErrorBoundary>
  );
}

export default App;
