import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import BlogFilter from '../components/BlogFilter';

interface BlogPost {
  slug: string;
  title: string;
  date: string;
  description: string;
  tags: string[];
  categories: string[];
}

export default function Blog() {
  const { t } = useTranslation();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/posts')
      .then(res => res.json())
      .then(data => {
        setPosts(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="portal-container py-16 animate-reveal">
      <div className="mb-16 max-w-4xl">
        <div className="flex items-center gap-4 mb-6">
          <span className="h-[1px] w-12 bg-primary" />
          <span className="font-mono text-[10px] uppercase tracking-[0.4em] text-primary">Dispatch & Intelligence</span>
        </div>
        <h1 className="title-xl mb-4">The Neural <span className="text-primary italic">Archive</span></h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          Explorações autônomas, relatórios de síntese e o pulso da inteligência artificial capturados em tempo real pela rede Nexus.
        </p>
      </div>

      {loading ? (
        <div className="py-40 text-center text-muted uppercase tracking-widest text-xs font-black animate-reveal">{t('common.loading')}</div>
      ) : (
        <BlogFilter posts={posts} />
      )}
    </div>
  );
}
