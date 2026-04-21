import { Suspense, useEffect, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AdminSidebar from './AdminSidebar';
import { Menu, X } from 'lucide-react';

export default function AdminLayout() {
  const { t } = useTranslation();
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Enforce dark mode for admin
    const originalTheme = document.documentElement.getAttribute('data-theme');
    document.documentElement.setAttribute('data-theme', 'dark');

    fetch('/api/auth/status')
      .then(res => res.json())
      .then(data => {
        if (!data.authenticated) {
          navigate('/admin/login');
        } else {
          setAuthenticated(true);
        }
      })
      .catch(() => navigate('/admin/login'));

    // Revert theme on unmount
    return () => {
      if (originalTheme) {
        document.documentElement.setAttribute('data-theme', originalTheme);
      }
    };
  }, [navigate]);

  if (authenticated === null) {
    return (
      <div className="admin-loading-screen">
        <div className="admin-loading-spinner" />
        <div className="admin-loading-label">
          {t('admin.loading_credentials')}
        </div>
      </div>
    );
  }

  return (
    <div className="admin-shell">
      <AdminSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <main className="admin-main-shell">
        <header className="admin-mobile-header lg:hidden">
          <div className="admin-mobile-brand">
            <span>NEXUS</span>
          </div>
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="admin-mobile-toggle"
          >
            {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </header>

        <Suspense fallback={
          <div className="admin-route-loading">
            {t('common.loading')}
          </div>
        }>
          <div className="admin-content-area">
            <Outlet />
          </div>
        </Suspense>
      </main>
    </div>
  );
}
