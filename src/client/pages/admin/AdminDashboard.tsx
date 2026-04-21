import { useState, useEffect } from 'react';
import { FileText, Zap, Settings, Activity, ArrowRight, BarChart3, Database } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AdminPageWrapper from '../../components/AdminPageWrapper';

interface ProviderStat {
  type: string;
  count: number;
}

export default function AdminDashboard() {
  const { t } = useTranslation();
  const [stats, setStats] = useState({
    posts: 0,
    providers: 0,
    lastUpdate: 'N/A',
  });
  const [providerStats, setProviderStats] = useState<ProviderStat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetch('/api/posts').then((res) => res.json()).catch(() => []),
      fetch('/api/admin/providers').then((res) => res.json()).catch(() => []),
      fetch('/api/admin/stats/providers').then((res) => res.json()).catch(() => []),
    ])
      .then(([posts, providers, pStats]) => {
        setStats({
          posts: Array.isArray(posts) ? posts.length : 0,
          providers: Array.isArray(providers) ? providers.length : 0,
          lastUpdate: new Date().toLocaleTimeString(),
        });
        setProviderStats(Array.isArray(pStats) ? pStats : []);
      })
      .catch((err) => console.error('Stats fetch failed', err))
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    { 
      title: t('admin.dashboard.published_reports'), 
      value: stats.posts, 
      icon: FileText, 
      color: 'text-blue-500', 
      bg: 'bg-blue-500/10',
      link: '/admin/posts' 
    },
    { 
      title: t('admin.dashboard.connected_providers'), 
      value: stats.providers, 
      icon: Zap, 
      color: 'text-amber-500', 
      bg: 'bg-amber-500/10',
      link: '/admin/providers' 
    },
    { 
      title: t('admin.dashboard.active_nodes'), 
      value: providerStats.reduce((acc, curr) => acc + curr.count, 0), 
      icon: Activity, 
      color: 'text-emerald-500', 
      bg: 'bg-emerald-500/10' 
    },
  ];

  return (
    <AdminPageWrapper maxWidth="xl">
      <div className="mb-12">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">System Overview</span>
        </div>
        <h1 className="text-4xl font-black uppercase tracking-tight mb-4">
          {t('admin.dashboard.title')} <span className="text-primary">.</span>
        </h1>
        <p className="text-muted-foreground max-w-2xl">{t('admin.dashboard.description')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {cards.map((card) => (
          <article key={card.title} className="premium-card p-8 group hover:border-primary/30 transition-all">
            <div className="flex items-center justify-between mb-8">
              <div className={`p-4 rounded-2xl ${card.bg} ${card.color}`}>
                <card.icon className="w-6 h-6" />
              </div>
              {card.link && (
                <Link to={card.link} className="p-2 hover:bg-white/5 rounded-full transition-colors text-muted-foreground hover:text-primary">
                  <ArrowRight className="w-5 h-5" />
                </Link>
              )}
            </div>
            <div className="space-y-1">
              <strong className="text-4xl font-black tabular-nums">{loading ? '...' : card.value}</strong>
              <h2 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{card.title}</h2>
            </div>
          </article>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <section className="lg:col-span-8">
          <div className="premium-card p-8 min-h-[400px] flex flex-col">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 text-primary rounded-xl">
                  <BarChart3 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black uppercase tracking-tight">{t('admin.dashboard.editorial_control_title')}</h3>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest">{t('admin.dashboard.operational_mode')}</p>
                </div>
              </div>
            </div>
            
            <div className="flex-1 flex flex-col justify-center items-center text-center p-8 bg-white/5 border border-dashed border-white/10 rounded-3xl">
              <SparklesIcon className="w-12 h-12 text-primary mb-6 opacity-20" />
              <p className="text-sm text-muted-foreground mb-8 max-w-md">
                {t('admin.dashboard.editorial_control_desc')}
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link to="/admin/generate" className="btn btn-primary px-8">
                  <Activity className="w-5 h-5" />
                  {t('admin.dashboard.open_autopilot')}
                </Link>
                <Link to="/admin/settings" className="btn btn-secondary px-8">
                  <Settings className="w-5 h-5" />
                  {t('nav.settings')}
                </Link>
              </div>
            </div>
          </div>
        </section>

        <aside className="lg:col-span-4">
          <div className="premium-card p-8 h-full">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl">
                <Database className="w-5 h-5" />
              </div>
              <h3 className="font-black uppercase tracking-tight">{t('admin.dashboard.infrastructure')}</h3>
            </div>
            
            <div className="space-y-4">
              {providerStats.length === 0 ? (
                <div className="p-6 text-center border border-dashed border-white/5 rounded-2xl opacity-30 text-[10px] font-black uppercase tracking-widest">
                  {t('admin.dashboard.no_provider_found')}
                </div>
              ) : (
                providerStats.map((provider) => (
                  <div key={provider.type} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 hover:border-emerald-500/30 transition-all">
                    <div className="flex items-center gap-4">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="font-black uppercase text-xs tracking-tight">{provider.type}</span>
                    </div>
                    <span className="font-mono text-xs bg-emerald-500/20 text-emerald-500 px-3 py-1 rounded-full font-bold">
                      {provider.count}
                    </span>
                  </div>
                ))
              )}
            </div>

            <div className="mt-8 pt-8 border-t border-white/5">
              <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest opacity-40">
                <span>{t('admin.dashboard.last_update')}</span>
                <span>{stats.lastUpdate}</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </AdminPageWrapper>
  );
}

function SparklesIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
    </svg>
  );
}
