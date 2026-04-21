'use client';

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { buildEditorialCover } from '../utils/editorialCover';
import { Clock, Zap, TrendingUp, ChevronRight } from 'lucide-react';

interface BlogPost {
  slug: string;
  title: string;
  date: string;
  description: string;
  tags: string[];
  categories: string[];
}

function normalizeCategory(category?: string) {
  if (!category || category.toLowerCase() === 'uncategorized') return 'Geral';
  return category;
}

function formatRelativeTime(dateStr: string) {
  try {
    const date = new Date(dateStr);
    const diffInHours = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60));
    if (diffInHours === 0) return 'Agora';
    if (diffInHours < 24) return `${diffInHours}h atrás`;
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
  } catch { return dateStr; }
}

export default function Home() {
  const { t } = useTranslation();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/posts')
      .then((res) => res.json())
      .then((data) => {
        setPosts(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="portal-container py-40 text-center animate-reveal">
        <div className="loading-spinner mb-6 mx-auto" />
        <p className="font-mono text-[10px] uppercase tracking-[0.4em] text-primary">Sincronizando Nexus...</p>
      </div>
    );
  }

  const featured = posts[0];
  const mainGridPosts = posts.slice(1, 7);
  const trendingPosts = posts.slice(7, 12);

  return (
    <div className="portal-container py-12 animate-reveal">
      {/* ── HERO SECTION ───────────────────────────────────── */}
      {featured ? (
        <section className="relative rounded-3xl overflow-hidden bg-foreground min-h-[600px] flex items-end group">
          {/* Background Image with optimized overlay */}
          <div className="absolute inset-0 z-0">
            <img 
              src={buildEditorialCover(featured.title, featured.categories[0])} 
              className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-1000"
              alt={featured.title}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-foreground via-foreground/20 to-transparent" />
          </div>

          {/* Content */}
          <div className="relative z-10 p-8 md:p-16 w-full max-w-4xl">
            <Link to={`/blog/${featured.slug}`} className="block group/link">
              <div className="flex items-center gap-4 mb-8">
                <span className="px-4 py-1.5 rounded-full bg-primary/20 border border-primary/30 backdrop-blur-md text-primary text-[10px] font-black uppercase tracking-[0.2em]">
                  Featured Report
                </span>
                <span className="text-background/40 font-mono text-[10px] uppercase tracking-widest">
                  {normalizeCategory(featured.categories[0])}
                </span>
              </div>
              
              <h1 className="text-4xl md:text-7xl font-black text-white uppercase tracking-tighter leading-[0.9] mb-8 group-hover/link:text-primary transition-colors">
                {featured.title}
              </h1>
              
              <p className="text-lg text-white/60 mb-12 max-w-2xl line-clamp-2 leading-relaxed">
                {featured.description}
              </p>

              <div className="flex flex-wrap items-center gap-8 text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
                <div className="flex items-center gap-2">
                  <Clock className="w-3 h-3 text-primary" />
                  <span>{formatRelativeTime(featured.date)}</span>
                </div>
                <div>Leitura 5 min</div>
                <div className="text-white">Nexus Intelligence Dispatch</div>
              </div>
            </Link>
          </div>

          {/* Decorative side element */}
          <div className="absolute right-12 bottom-12 hidden lg:block">
            <Link to={`/blog/${featured.slug}`} className="w-20 h-20 rounded-full border border-white/20 flex items-center justify-center text-white hover:bg-primary hover:border-primary transition-all">
              <ChevronRight className="w-8 h-8" />
            </Link>
          </div>
        </section>
      ) : (
        <div className="h-[600px] rounded-3xl bg-muted flex items-center justify-center border border-dashed border-border">
           <div className="text-center">
             <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-6" />
             <p className="text-muted-foreground uppercase tracking-[0.3em] font-black text-xs">Iniciando Rede Neural...</p>
           </div>
        </div>
      )}

      {/* ── MAIN GRID ───────────────────────────────────────── */}
      <div className="editorial-grid mt-12">
        <main className="editorial-main">
          <div className="flex items-center gap-6 mb-12">
            <h2 className="title-md">{t('portal.recent_reports')}</h2>
            <div className="h-[1px] flex-1 bg-border/10" />
            <Link to="/blog" className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-primary hover:gap-3 transition-all">
              {t('portal.see_all')} <ChevronRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="editorial-card-grid">
            {mainGridPosts.map((post) => (
              <article key={post.slug} className="editorial-card group">
                <Link to={`/blog/${post.slug}`} className="editorial-card-img-link">
                  <img 
                    src={buildEditorialCover(post.title, post.categories[0])} 
                    className="editorial-card-img" 
                    alt={post.title}
                  />
                </Link>
                <div className="flex flex-col gap-3">
                  <span className="category-label">{normalizeCategory(post.categories[0])}</span>
                  <Link to={`/blog/${post.slug}`}>
                    <h3 className="editorial-card-title group-hover:text-primary transition-colors">
                      {post.title}
                    </h3>
                  </Link>
                  <p className="editorial-card-excerpt">{post.description}</p>
                  <div className="editorial-card-meta mt-auto pt-4 border-t border-border/10">
                    <Clock className="w-3 h-3" />
                    <span>{formatRelativeTime(post.date)}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </main>

        <aside className="editorial-sidebar">
          {/* Neural Pulse Widget */}
          <div className="sidebar-widget" style={{ background: 'var(--foreground)', color: '#fff', border: 'none' }}>
            <div className="flex items-center gap-3 mb-6">
              <Zap className="w-5 h-5 text-primary" />
              <h3 className="sidebar-widget-title" style={{ color: '#fff', border: 'none', marginBottom: 0, padding: 0 }}>{t('portal.neural_pulse')}</h3>
            </div>
            <p className="text-sm leading-relaxed mb-6" style={{ color: 'rgba(255,255,255,0.6)' }}>
              {t('portal.neural_pulse_desc')}
            </p>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-white/10">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest">Nexus-Prime: ONLINE</span>
            </div>
          </div>

          {/* Trending Widget */}
          <div className="sidebar-widget">
            <div className="flex items-center gap-3 mb-8">
              <TrendingUp className="w-5 h-5 text-primary" />
              <h3 className="sidebar-widget-title" style={{ border: 'none', marginBottom: 0, padding: 0 }}>Most Intelligence</h3>
            </div>
            <div className="flex flex-col gap-8">
              {trendingPosts.map((post, i) => (
                <Link key={post.slug} to={`/blog/${post.slug}`} className="group flex gap-4 items-start">
                  <span className="font-display text-4xl font-black text-border group-hover:text-primary/20 transition-colors leading-none">
                    {(i + 1).toString().padStart(2, '0')}
                  </span>
                  <div>
                    <span className="category-label text-[9px] mb-1">{normalizeCategory(post.categories[0])}</span>
                    <h4 className="font-bold text-sm leading-tight group-hover:text-primary transition-colors">
                      {post.title}
                    </h4>
                    <span className="block mt-2 font-mono text-[9px] uppercase text-muted-foreground">
                      {formatRelativeTime(post.date)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Ad Placeholder / System Status */}
          <div className="p-8 border border-dashed border-border rounded-xl opacity-40 text-[10px] font-mono leading-relaxed uppercase tracking-wider">
            NODES ATIVOS: 1,024<br/>
            TRAFEGO: NOMINAL<br/>
            LATÊNCIA: 42ms<br/>
            SINCRO: {new Date().toLocaleTimeString()}
          </div>
        </aside>
      </div>
    </div>
  );
}
