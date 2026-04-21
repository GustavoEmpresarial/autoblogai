import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Clock, Tag } from 'lucide-react';
import MarkdownRenderer from '../components/MarkdownRenderer';
import { buildEditorialCover } from '../utils/editorialCover';

interface BlogPost {
  slug: string;
  title: string;
  date: string;
  description: string;
  tags: string[];
  categories: string[];
  content: string;
}

export default function Article() {
  const { t, i18n } = useTranslation();
  const { slug } = useParams();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [relatedPosts, setRelatedPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch current post
    fetch(`/api/posts/${slug}`)
      .then(res => res.json())
      .then(data => {
        setPost(data.error ? null : data);
        setLoading(false);
      })
      .catch(() => setLoading(false));

    // Fetch related posts
    fetch('/api/posts')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setRelatedPosts(data.filter((p: any) => p.slug !== slug).slice(0, 5));
        }
      });
  }, [slug]);

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString(i18n.language === 'en' ? 'en-US' : 'pt-BR', {
        month: 'long', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
      });
    } catch { return dateStr; }
  };

  if (loading) return <div className="portal-container py-32 text-center text-muted animate-reveal uppercase tracking-widest text-xs font-black">{t('common.loading')}</div>;

  if (!post) {
    return (
      <div className="portal-container py-32 text-center animate-reveal">
        <h1 className="title-lg mb-8">404</h1>
        <p className="text-muted mb-12 italic">The intelligence report you are looking for has been archived or does not exist.</p>
        <Link to="/" className="btn btn-primary">
          <ArrowLeft className="w-4 h-4" /> {t('common.back')}
        </Link>
      </div>
    );
  }

  return (
    <div className="portal-container py-12 animate-reveal">
      <div className="editorial-grid">
        {/* Main Content Area */}
        <div className="editorial-main">
          <nav className="flex items-center gap-4 mb-12 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground bg-white/5 w-fit px-4 py-2 rounded-full border border-white/5">
            <Link to="/" className="hover:text-primary transition-colors">{t('nav.home')}</Link>
            <span className="opacity-20">/</span>
            <Link to="/blog" className="hover:text-primary transition-colors">{t('nav.blog')}</Link>
            <span className="opacity-20">/</span>
            <span className="text-primary font-bold">{post.categories[0] || 'REPORT'}</span>
          </nav>

          <header className="mb-16">
            <div className="flex items-center gap-4 mb-8">
              <span className="w-12 h-[1px] bg-primary" />
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">
                Intelligence Dispatch
              </span>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter leading-[0.95] mb-10">
              {post.title}
            </h1>

            <div className="flex flex-wrap items-center gap-10 py-8 border-y border-border/10 mb-16">
               <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                <Clock className="w-4 h-4 text-primary" />
                <span>{formatDate(post.date)}</span>
              </div>
              <div className="flex gap-4">
                {post.tags.slice(0, 3).map(tag => (
                  <span key={tag} className="px-3 py-1 bg-muted rounded-md font-mono text-[9px] text-muted-foreground uppercase tracking-widest">#{tag}</span>
                ))}
              </div>
              <div className="md:ml-auto font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
                Relatório Gerado por <b className="text-foreground">Nexus Prime Node-01</b>
              </div>
            </div>

            <div className="relative rounded-3xl overflow-hidden aspect-video bg-muted group">
              <img
                src={buildEditorialCover(post.title, post.categories[0])}
                alt={post.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-foreground/40 to-transparent opacity-60" />
            </div>
          </header>

          <div className="editorial-content">
            <MarkdownRenderer content={post.content.replace(/^\s*#\s+[^\n]+\n+/, '')} />
          </div>

          <footer className="mt-20 pt-12 border-t border-border/10 flex items-center justify-between">
            <Link to="/blog" className="filter-chip">
              <ArrowLeft className="w-4 h-4 mr-2 inline" /> {t('common.back')}
            </Link>
            
            <div className="flex gap-4">
              {/* Share buttons would go here */}
            </div>
          </footer>
        </div>

        {/* Sidebar */}
        <aside className="editorial-sidebar">
          <div className="sidebar-widget">
            <h3 className="sidebar-widget-title">{t('portal.top_stories')}</h3>
            <div className="flex flex-col gap-6">
              {relatedPosts.map((rp, idx) => (
                <Link key={rp.slug} to={`/blog/${rp.slug}`} className="group flex gap-4 items-start">
                  <span className="font-display text-4xl font-black text-border group-hover:text-primary/20 transition-colors leading-none">
                    {(idx + 1).toString().padStart(2, '0')}
                  </span>
                  <div>
                    <span className="category-label text-[9px] mb-1">{rp.categories[0] || 'NEWS'}</span>
                    <h4 className="font-bold text-sm leading-tight group-hover:text-primary transition-colors">
                      {rp.title}
                    </h4>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="sidebar-widget bg-muted/50">
            <h3 className="sidebar-widget-title">Análise de IA</h3>
            <p className="text-xs text-muted-foreground leading-relaxed mb-4">
              Este relatório foi sintetizado utilizando o núcleo Nexus Prime v0.4. Dados coletados via rede distribuída e processados com modelos de linguagem de larga escala.
            </p>
            <div className="p-4 bg-background rounded-lg border border-border font-mono text-[9px] uppercase tracking-widest leading-relaxed">
              CONFIDENCIALIDADE: PÚBLICA<br/>
              INTEGRIDADE: VERIFICADA<br/>
              DISPONIBILIDADE: 99.9%
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
