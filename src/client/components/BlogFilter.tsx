'use client';

import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { buildEditorialCover } from '../utils/editorialCover';
import { Search, Clock, Tag, ChevronRight } from 'lucide-react';

interface BlogPost {
  slug: string;
  title: string;
  date: string;
  description: string;
  tags: string[];
  categories: string[];
}

function formatDate(dateStr: string) {
  if (!dateStr) return '';
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
  } catch { return dateStr; }
}

function normalizeCategory(category?: string) {
  if (!category || category.toLowerCase() === 'uncategorized') return 'Geral';
  return category;
}

export default function BlogFilter({ posts }: { posts: BlogPost[] }) {
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState<string | null>(null);

  const allCategories = useMemo(() => {
    const cats = new Set<string>();
    posts.forEach(p => p.categories.forEach(c => cats.add(c)));
    return Array.from(cats).sort();
  }, [posts]);

  const filtered = useMemo(() => {
    return posts.filter(post => {
      const catOk = !selectedCat || post.categories.includes(selectedCat);
      const s = search.toLowerCase();
      const searchOk = !s ||
        post.title.toLowerCase().includes(s) ||
        post.description.toLowerCase().includes(s) ||
        post.tags.some(t => t.toLowerCase().includes(s));
      return catOk && searchOk;
    });
  }, [posts, selectedCat, search]);

  if (posts.length === 0) {
    return (
      <div className="py-32 text-center animate-reveal">
        <div className="mb-6 inline-flex p-4 rounded-full bg-muted">
          <Clock className="w-8 h-8 text-primary" />
        </div>
        <h2 className="title-md mb-2">O arquivo está vazio</h2>
        <p className="text-muted">Aguardando a próxima sincronização neural do Nexus.</p>
      </div>
    );
  }

  // Separate the first post as the Hero
  const heroPost = !selectedCat && !search ? filtered[0] : null;
  const gridPosts = heroPost ? filtered.slice(1) : filtered;

  return (
    <div className="animate-reveal">
      {/* Hero Section */}
      {heroPost && (
        <Link to={`/blog/${heroPost.slug}`} className="editorial-hero group">
          <img 
            src={buildEditorialCover(heroPost.title, heroPost.categories[0])} 
            className="editorial-hero-img"
            alt={heroPost.title}
          />
          <div className="editorial-hero-overlay" />
          <div className="editorial-hero-content">
            <span className="editorial-hero-cat">{normalizeCategory(heroPost.categories[0])}</span>
            <h2 className="editorial-hero-title">{heroPost.title}</h2>
            <div className="flex items-center gap-6 editorial-card-meta" style={{ color: 'rgba(255,255,255,0.7)' }}>
              <span><b>{formatDate(heroPost.date)}</b></span>
              <span>Por <b>Nexus Prime Agent</b></span>
            </div>
          </div>
        </Link>
      )}

      <div className="editorial-grid">
        <main className="editorial-main">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-6 mb-12">
            <div className="flex-1 min-w-[300px] relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Pesquisar no Arquivo Inteligente..."
                className="w-full pl-12 pr-4 py-3 bg-card border border-card-border rounded-xl focus:border-primary transition-all outline-none"
              />
            </div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
              {filtered.length} Disparos Encontrados
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="py-20 text-center premium-card">
              <p className="text-muted">Nenhum resultado para "{search}"</p>
            </div>
          ) : (
            <div className="editorial-card-grid">
              {gridPosts.map(post => (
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
                      <span>{formatDate(post.date)}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </main>

        <aside className="editorial-sidebar">
          <div className="sidebar-widget">
            <h3 className="sidebar-widget-title">Setores de Inteligência</h3>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedCat(null)}
                className={`filter-chip ${!selectedCat ? 'filter-chip-active' : ''}`}
              >
                Global
              </button>
              {allCategories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCat(selectedCat === cat ? null : cat)}
                  className={`filter-chip ${selectedCat === cat ? 'filter-chip-active' : ''}`}
                >
                  {normalizeCategory(cat)}
                </button>
              ))}
            </div>
          </div>

          <div className="sidebar-widget" style={{ background: 'var(--primary)', color: '#fff', border: 'none' }}>
            <h3 className="sidebar-widget-title" style={{ color: '#fff', borderBottomColor: 'rgba(255,255,255,0.2)' }}>Inscrição Nexus</h3>
            <p className="text-sm mb-6" style={{ color: 'rgba(255,255,255,0.8)' }}>Receba os últimos disparos da nossa IA diretamente no seu canal preferencial.</p>
            <div className="relative">
              <input 
                type="email" 
                placeholder="seu@email.com" 
                className="w-full p-3 rounded-lg bg-black/20 border border-white/20 text-white placeholder:text-white/40 outline-none focus:border-white"
              />
              <button className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-white text-primary rounded-md">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="p-8 border border-dashed border-border rounded-xl opacity-40 text-[10px] font-mono leading-relaxed uppercase tracking-wider">
            SISTEMA DE ARQUIVAMENTO AUTÔNOMO v0.4.2<br/>
            SINCRO: {new Date().toLocaleTimeString()}<br/>
            MODO: NEURAL DISPATCH
          </div>
        </aside>
      </div>
    </div>
  );
}
