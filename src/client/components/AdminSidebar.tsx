import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  Layout, 
  Settings, 
  Globe, 
  FileText, 
  LogOut,
  Zap,
  BookOpen,
  Shield,
  Rss,
  UserCircle,
  Megaphone,
  Terminal,
  Activity,
  Sparkles
} from 'lucide-react';

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AdminSidebar({ isOpen, onClose }: AdminSidebarProps) {
  const { t } = useTranslation();
  const location = useLocation();
  
  const menuItems = [
    { name: t('nav.dashboard'), path: '/admin', icon: Layout },
    { name: t('nav.news'), path: '/admin/posts', icon: FileText },
    { name: t('nav.autopilot'), path: '/admin/generate', icon: Activity },
    { name: t('nav.sources'), path: '/admin/feeds', icon: Rss },
    { name: t('nav.notebook'), path: '/admin/notebook', icon: BookOpen },
    { name: t('nav.providers'), path: '/admin/providers', icon: Shield },
    { name: t('nav.prompts'), path: '/admin/prompts', icon: Sparkles },
    { name: t('nav.logs'), path: '/admin/logs', icon: Terminal },
    { name: t('nav.ads'), path: '/admin/ads', icon: Megaphone },
    { name: t('nav.settings'), path: '/admin/settings', icon: Settings },
  ];

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/admin/login';
  };

  return (
    <>
      {isOpen && (
        <div 
          className="admin-sidebar-overlay lg:hidden"
          onClick={onClose}
        />
      )}

    <aside className={`admin-sidebar ${isOpen ? 'admin-sidebar-open' : ''}`}>
      <div className="admin-sidebar-brand">
        <div className="admin-brand-lockup">
          <div className="admin-brand-mark">
            <Globe className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="admin-brand-title">NEXUS <em>AI</em></span>
            <span className="admin-brand-subtitle">{t('admin.sidebar.brand_subtitle')}</span>
          </div>
        </div>
      </div>
      
      <nav className="admin-sidebar-nav">
        <div className="admin-sidebar-section">
          <span>{t('nav.core_systems')}</span>
        </div>
        
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => {
                if (window.innerWidth < 1024) onClose();
              }}
              className={`admin-sidebar-link ${isActive ? 'admin-sidebar-link-active' : ''}`}
            >
              <div className={`admin-sidebar-icon ${isActive ? 'admin-sidebar-icon-active' : ''}`}>
                <Icon className="w-4 h-4" />
              </div>
              <span className="admin-sidebar-text">{item.name}</span>
              {isActive && (
                <div className="admin-sidebar-dot" />
              )}
            </Link>
          );
        })}
      </nav>
      
      <div className="admin-sidebar-footer">
        <button 
          onClick={handleLogout}
          className="admin-sidebar-logout"
        >
          <div className="admin-sidebar-icon">
            <LogOut className="w-4 h-4" />
          </div>
          {t('nav.exit')}
        </button>
      </div>
    </aside>
    </>
  );
}
