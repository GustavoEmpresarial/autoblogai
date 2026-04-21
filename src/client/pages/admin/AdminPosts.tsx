import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import DeleteButton from '../../components/DeleteButton';
import { FileText, Eye, Trash2, Plus, Search, Calendar } from 'lucide-react';
import AdminPageWrapper from '../../components/AdminPageWrapper';

interface BlogPost {
  slug: string;
  title: string;
  date: string;
  categories: string[];
}

export default function AdminPosts() {
  const { t } = useTranslation();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPosts = async () => {
    try {
      const res = await fetch('/api/posts');
      if (res.ok) {
        const data = await res.json();
        setPosts(data);
      }
    } catch (err) {
      console.error('Failed to fetch posts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  if (loading) {
    return <div className="py-32 text-center text-muted animate-reveal uppercase tracking-widest text-xs font-black">{t('common.loading')}</div>;
  }

  return (
    <AdminPageWrapper maxWidth="xl">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 mb-12 animate-reveal">
        <div>
          <span className="category-badge mb-3">{t('admin.posts.eyebrow')}</span>
          <h1 className="title-md">{t('admin.posts.title')} <span className="opacity-20">{t('admin.posts.title_suffix')}</span></h1>
        </div>
        <Link to="/admin/generate" className="btn btn-primary">
          <Plus className="w-4 h-4" />
          {t('admin.posts.create_new')}
        </Link>
      </div>

      <div className="premium-card p-0 overflow-hidden animate-reveal">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-secondary border-b border-border">
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted">{t('admin.posts.col_title')}</th>
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted text-center">{t('admin.posts.col_sector')}</th>
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted text-center">{t('admin.posts.col_timestamp')}</th>
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted text-right">{t('admin.posts.col_actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {posts.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-8 py-20 text-center text-muted italic text-sm font-light">
                    {t('admin.posts.no_reports')}
                  </td>
                </tr>
              ) : (
                posts.map((post) => (
                  <tr key={post.slug} className="hover:bg-primary/[0.02] transition-colors group">
                    <td className="px-8 py-6">
                      <Link to={`/blog/${post.slug}`} className="font-bold hover:text-primary transition-colors line-clamp-1 text-sm uppercase tracking-tight">
                        {post.title}
                      </Link>
                    </td>
                    <td className="px-8 py-6 text-center">
                      <span className="text-[9px] font-black text-primary border border-primary/20 px-3 py-1 rounded-full uppercase tracking-widest">
                        {post.categories[0] || 'N/A'}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-center">
                      <div className="flex flex-col items-center gap-1 opacity-40 group-hover:opacity-100 transition-opacity">
                         <Calendar className="w-3 h-3" />
                         <span className="text-[9px] font-mono">{new Date(post.date).toLocaleDateString()}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center justify-end gap-6 whitespace-nowrap">
                        <Link to={`/blog/${post.slug}`} className="inline-flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-muted hover:text-primary transition-all">
                          <Eye className="w-3.5 h-3.5" />
                          {t('admin.posts.access')}
                        </Link>
                        <DeleteButton slug={post.slug} onSuccess={fetchPosts} />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminPageWrapper>
  );
}
