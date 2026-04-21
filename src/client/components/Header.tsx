import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Menu, X, Search, User, Globe } from 'lucide-react';

interface HeaderProps {
  toggleTheme: () => void;
  theme: string;
}

export default function Header({ toggleTheme, theme }: HeaderProps) {
  const { t, i18n } = useTranslation();
  const [blogName, setBlogName] = useState('AutoBlog');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    fetch('/api/admin/settings')
      .then((res) => res.json())
      .then((data) => {
        if (data.blog_name) setBlogName(data.blog_name);
      })
      .catch(() => {});
  }, []);

  const today = new Date().toLocaleDateString(i18n.language === 'en' ? 'en-US' : 'pt-BR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short'
  });

  const navLinks = [
    { name: t('nav.home'), path: '/' },
    { name: t('nav.blog'), path: '/blog' },
    { name: t('nav.news'), path: '/about' },
  ];

  return (
    <header className="w-full z-50 bg-background border-b border-border sticky top-0">
      {/* Top Utility Bar */}
      <div className="bg-foreground text-background py-2 hidden md:block">
        <div className="portal-container flex justify-between items-center text-[10px] font-black uppercase tracking-[0.2em]">
          <div className="flex gap-6">
            <span className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              Nexus Network Active
            </span>
            <span className="opacity-40">System v0.4.2</span>
          </div>
          <div className="flex gap-6">
            <span>{today}</span>
            <Link to="/admin" className="hover:text-primary transition-colors flex items-center gap-2">
              <User className="w-3 h-3" /> Admin Terminal
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="portal-container py-6">
        <div className="flex items-center justify-between gap-8">
          {/* Logo */}
          <Link to="/" className="text-3xl font-black uppercase tracking-tighter flex items-center gap-2 group">
            <div className="p-2 bg-primary text-white rounded-lg group-hover:rotate-12 transition-transform">
              <Globe className="w-6 h-6" />
            </div>
            <span>
              {blogName.split(' ')[0]}<span className="text-primary">.</span>{blogName.split(' ')[1] || 'AI'}
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-12">
            {navLinks.map(link => (
              <Link 
                key={link.path} 
                to={link.path}
                className={`text-[11px] font-black uppercase tracking-[0.2em] transition-colors hover:text-primary ${
                  location.pathname === link.path ? 'text-primary' : 'text-muted-foreground'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate('/blog')}
              className="p-3 hover:bg-muted rounded-full transition-colors hidden sm:block"
            >
              <Search className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-3 hover:bg-muted rounded-full transition-colors lg:hidden"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
            <Link to="/admin" className="btn btn-primary hidden lg:flex px-6 py-2">
              Terminal
            </Link>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="lg:hidden pt-8 pb-4 border-t border-border mt-6 animate-reveal">
            <div className="flex flex-col gap-6">
              {navLinks.map(link => (
                <Link 
                  key={link.path} 
                  to={link.path}
                  onClick={() => setIsMenuOpen(false)}
                  className={`text-xl font-black uppercase tracking-tight ${
                    location.pathname === link.path ? 'text-primary' : ''
                  }`}
                >
                  {link.name}
                </Link>
              ))}
              <div className="pt-6 border-t border-border flex flex-col gap-4">
                <Link to="/admin" className="btn btn-primary w-full py-4 text-sm font-black">
                  Acessar Terminal
                </Link>
                <div className="flex justify-between items-center px-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                  <span>{today}</span>
                  <span className="text-primary">Online</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
