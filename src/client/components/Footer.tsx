import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Globe, ArrowUpRight } from 'lucide-react';

export default function Footer() {
  const { t } = useTranslation();
  const [blogName, setBlogName] = useState('AutoBlog');
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    fetch('/api/admin/settings')
      .then((res) => res.json())
      .then((data) => {
        if (data.blog_name) setBlogName(data.blog_name);
      })
      .catch(() => {});
  }, []);

  return (
    <footer className="w-full bg-foreground text-background pt-24 pb-12 overflow-hidden mt-20">
      <div className="portal-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-24 mb-24">
          
          <div className="lg:col-span-6">
            <Link to="/" className="text-4xl font-black uppercase tracking-tighter flex items-center gap-3 mb-8 group w-fit">
              <div className="p-2 bg-primary text-white rounded-lg group-hover:rotate-12 transition-transform">
                <Globe className="w-8 h-8" />
              </div>
              <span>
                {blogName.split(' ')[0]}<span className="text-primary">.</span>{blogName.split(' ')[1] || 'AI'}
              </span>
            </Link>
            <p className="text-xl text-background/40 max-w-md leading-relaxed mb-12">
              {t('footer.description')}
            </p>
            <div className="flex gap-12">
              <div className="space-y-4">
                <div className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">System Status</div>
                <div className="flex items-center gap-2 text-[11px] font-black uppercase tracking-widest">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  All Systems Operational
                </div>
              </div>
              <div className="space-y-4">
                <div className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Network</div>
                <div className="flex items-center gap-2 text-[11px] font-black uppercase tracking-widest">
                   Nexus Prime Node-01
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3">
            <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-primary mb-8">{t('footer.navigation')}</h4>
            <nav className="flex flex-col gap-6">
              {[
                { name: t('nav.home'), path: '/' },
                { name: t('nav.blog'), path: '/blog' },
                { name: t('nav.news'), path: '/about' },
                { name: 'Admin Terminal', path: '/admin' }
              ].map(link => (
                <Link key={link.path} to={link.path} className="group flex items-center justify-between text-sm font-black uppercase tracking-widest hover:text-primary transition-colors">
                  {link.name}
                  <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-all translate-y-1 group-hover:translate-y-0" />
                </Link>
              ))}
            </nav>
          </div>

          <div className="lg:col-span-3">
            <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-primary mb-8">Intelligence</h4>
            <div className="p-8 bg-white/5 border border-white/5 rounded-3xl">
              <p className="text-xs leading-relaxed text-background/60 mb-6 italic">
                "{t('footer.note')}"
              </p>
              <div className="text-[9px] font-black uppercase tracking-widest opacity-40">
                Nexus Synthetic Editorial Unit
              </div>
            </div>
          </div>

        </div>

        <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-8 text-[10px] font-black uppercase tracking-[0.3em] text-background/20">
          <div>© {currentYear} {blogName} — {t('footer.rights')}</div>
          <div className="flex gap-12">
            <span>Powered by Nexus AI Core</span>
            <span>Security Verified</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
