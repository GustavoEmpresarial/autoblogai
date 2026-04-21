import { Suspense, lazy, useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Header from './components/Header';
import Footer from './components/Footer';
import AdminLayout from './components/AdminLayout';
import Home from './pages/Home';
import Blog from './pages/Blog';
import Article from './pages/Article';
import About from './pages/About';
import NotFound from './pages/NotFound';

// Admin Pages
const Login = lazy(() => import('./pages/Login'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminPosts = lazy(() => import('./pages/admin/AdminPosts'));
const AdminProviders = lazy(() => import('./pages/admin/AdminProviders'));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'));
const AdminGenerate = lazy(() => import('./pages/admin/AdminGenerate'));
const AdminNotebook = lazy(() => import('./pages/admin/AdminNotebook'));
const AdminFeeds = lazy(() => import('./pages/admin/AdminFeeds'));
const AdminAds = lazy(() => import('./pages/admin/AdminAds'));
const AdminLogs = lazy(() => import('./pages/admin/AdminLogs'));
const AdminPrompts = lazy(() => import('./pages/admin/AdminPrompts'));

function PublicLayout({ toggleTheme, theme }: { toggleTheme: () => void, theme: string }) {
  return (
    <div className="antialiased min-h-full flex flex-col public-layout-root">
      <Header toggleTheme={toggleTheme} theme={theme} />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

function getSystemTheme() {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function App() {
  const { t } = useTranslation();
  const [theme, setTheme] = useState(() => {
    const savedPreference = localStorage.getItem('theme-preference');
    if (savedPreference === 'light' || savedPreference === 'dark') {
      return savedPreference;
    }
    return getSystemTheme();
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const savedPreference = localStorage.getItem('theme-preference');

    if (savedPreference !== 'light' && savedPreference !== 'dark') {
      setTheme(mediaQuery.matches ? 'dark' : 'light');
    }

    const handleChange = (event: MediaQueryListEvent) => {
      const preference = localStorage.getItem('theme-preference');
      if (preference !== 'light' && preference !== 'dark') {
        setTheme(event.matches ? 'dark' : 'light');
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      localStorage.setItem('theme-preference', next);
      return next;
    });
  };

  return (
    <Router>
      <Suspense fallback={<div className="portal-container py-20 text-center uppercase tracking-widest text-sm opacity-50">{t('common.loading')}</div>}>
        <Routes>
          {/* Public Routes */}
          <Route element={<PublicLayout toggleTheme={toggleTheme} theme={theme} />}>
            <Route path="/" element={<Home />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<Article />} />
            <Route path="/about" element={<About />} />
          </Route>

          {/* Admin Routes */}
          <Route path="/admin/login" element={<Login />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="posts" element={<AdminPosts />} />
            <Route path="generate" element={<AdminGenerate />} />
            <Route path="feeds" element={<AdminFeeds />} />
            <Route path="notebook" element={<AdminNotebook />} />
            <Route path="providers" element={<AdminProviders />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="ads" element={<AdminAds />} />
            <Route path="logs" element={<AdminLogs />} />
            <Route path="prompts" element={<AdminPrompts />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </Router>
  );
}

export default App;
