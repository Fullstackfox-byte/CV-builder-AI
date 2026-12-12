import { lazy, Suspense } from 'react';
import { Route, Routes, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import ErrorBoundary from './components/ErrorBoundary';

const Landing = lazy(() => import('./pages/Landing'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Analyzer = lazy(() => import('./pages/Analyzer'));
const Assistant = lazy(() => import('./pages/Assistant'));
const Templates = lazy(() => import('./pages/Templates'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Wizard = lazy(() => import('./pages/Wizard'));
const Editor = lazy(() => import('./pages/Editor'));

function PageLoader() {
  return (
    <div role="status" className="flex h-screen items-center justify-center bg-navy-950 text-sm text-ink-secondary">
      <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-navy-900/80 px-5 py-3 backdrop-blur-xl">
        <span className="h-2.5 w-2.5 animate-ping rounded-full bg-cyan" />
        <span>Loading ATSResumeIQ...</span>
      </div>
    </div>
  );
}

export default function App() {
  document.title = 'ATSResumeIQ';
  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Landing />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/analyzer" element={<Analyzer />} />
            <Route path="/assistant" element={<Assistant />} />
            <Route path="/templates" element={<Templates />} />
            <Route path="/privacy" element={<Privacy />} />
          </Route>
          <Route path="/create" element={<Wizard />} />
          <Route path="/editor/:id" element={<Editor />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}
