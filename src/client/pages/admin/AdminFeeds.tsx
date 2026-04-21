import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Rss, Plus, Trash2, Globe, ExternalLink, AlertCircle, CheckCircle, Loader2, Edit2, X } from 'lucide-react';
import AdminPageWrapper from '../../components/AdminPageWrapper';

interface Feed {
  id: number;
  name: string;
  url: string;
  type: string;
  selector?: string;
  isActive: number;
  lastFetched?: string;
}

export default function AdminFeeds() {
  const { t } = useTranslation();
  const [feeds, setFeeds] = useState<Feed[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [newFeed, setNewFeed] = useState({ name: '', url: '', type: 'rss', selector: '', isActive: 1 });
  const [editFeed, setEditFeed] = useState({ name: '', url: '', type: 'rss', selector: '', isActive: 1 });
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    fetchFeeds();
  }, []);

  const fetchFeeds = async () => {
    try {
      const res = await fetch('/api/admin/feeds');
      if (res.ok) {
        const data = await res.json();
        setFeeds(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error('Fetch error');
    } finally {
      setLoading(false);
    }
  };

  const handleAddFeed = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/feeds', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newFeed)
      });
      if (res.ok) {
        setMessage({ text: t('admin.feeds.success'), type: 'success' });
        setNewFeed({ name: '', url: '', type: 'rss', selector: '', isActive: 1 });
        setIsAdding(false);
        fetchFeeds();
        setTimeout(() => setMessage({ text: '', type: '' }), 3000);
      }
    } catch (err) {
      setMessage({ text: t('admin.feeds.error'), type: 'error' });
    }
  };

  const handleUpdateFeed = async (id: number) => {
    try {
      const res = await fetch(`/api/admin/feeds/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editFeed)
      });
      if (res.ok) {
        setMessage({ text: t('admin.feeds.update_success'), type: 'success' });
        setEditingId(null);
        fetchFeeds();
        setTimeout(() => setMessage({ text: '', type: '' }), 3000);
      }
    } catch (err) {
      setMessage({ text: 'Error updating', type: 'error' });
    }
  };

  const toggleFeedStatus = async (feed: Feed) => {
    try {
      const res = await fetch(`/api/admin/feeds/${feed.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...feed, isActive: feed.isActive ? 0 : 1 })
      });
      if (res.ok) fetchFeeds();
    } catch (err) {
      console.error('Toggle error');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm(t('admin.feeds.confirm_delete'))) return;
    try {
      await fetch(`/api/admin/feeds/${id}`, { method: 'DELETE' });
      fetchFeeds();
    } catch (err) {
      console.error('Delete error');
    }
  };

  const startEdit = (feed: Feed) => {
    setEditingId(feed.id);
    setEditFeed({
      name: feed.name,
      url: feed.url,
      type: feed.type,
      selector: feed.selector || '',
      isActive: feed.isActive
    });
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary opacity-50" />
      </div>
    );
  }

  return (
    <AdminPageWrapper maxWidth="xl">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 mb-12 animate-reveal">
        <div>
          <span className="category-badge mb-3">{t('admin.feeds.subtitle')}</span>
          <h1 className="title-md">{t('admin.feeds.title')}</h1>
        </div>
        <button 
          onClick={() => { setIsAdding(!isAdding); setEditingId(null); }}
          className="btn btn-primary"
        >
          {isAdding ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {isAdding ? t('common.cancel') : t('admin.feeds.new_source')}
        </button>
      </div>

      {message.text && (
        <div className={`mb-12 p-6 rounded-2xl border flex items-center gap-4 animate-reveal ${message.type === 'success' ? 'bg-green-500/5 border-green-500/20 text-green-600' : 'bg-red-500/5 border-red-500/20 text-red-600'}`}>
          {message.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <span className="text-[10px] font-black uppercase tracking-widest">{message.text}</span>
        </div>
      )}

      {(isAdding || editingId !== null) && (
        <div className="premium-card p-6 mb-8 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-primary" />
          <h2 className="text-[11px] font-black uppercase tracking-[0.3em] mb-6 flex items-center gap-3">
            {editingId ? <Edit2 className="w-4 h-4 text-primary" /> : <Plus className="w-4 h-4 text-primary" />}
            {editingId ? t('admin.feeds.edit_source') : t('admin.feeds.add_source')}
          </h2>
          
          <form onSubmit={editingId ? (e) => { e.preventDefault(); handleUpdateFeed(editingId); } : handleAddFeed} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[9px] font-black uppercase tracking-widest opacity-40">{t('admin.feeds.source_title')}</label>
              <input 
                type="text" required
                value={editingId ? editFeed.name : newFeed.name}
                onChange={e => editingId ? setEditFeed({...editFeed, name: e.target.value}) : setNewFeed({...newFeed, name: e.target.value})}
                placeholder="e.g. Associated Press"
                className="w-full p-3 rounded-xl border border-border bg-secondary text-sm"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[9px] font-black uppercase tracking-widest opacity-40">{t('admin.feeds.connection_url')}</label>
              <input 
                type="url" required
                value={editingId ? editFeed.url : newFeed.url}
                onChange={e => editingId ? setEditFeed({...editFeed, url: e.target.value}) : setNewFeed({...newFeed, url: e.target.value})}
                placeholder="https://..."
                className="w-full p-3 rounded-xl border border-border bg-secondary text-xs font-mono"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[9px] font-black uppercase tracking-widest opacity-40">{t('admin.feeds.protocol')}</label>
              <select 
                value={editingId ? editFeed.type : newFeed.type}
                onChange={e => editingId ? setEditFeed({...editFeed, type: e.target.value}) : setNewFeed({...newFeed, type: e.target.value})}
                className="w-full p-3 rounded-xl border border-border bg-secondary text-sm"
              >
                <option value="rss">{t('admin.feeds.protocol_rss')}</option>
                <option value="scrape">{t('admin.feeds.protocol_scrape')}</option>
              </select>
            </div>
            {(editingId ? editFeed.type : newFeed.type) === 'scrape' && (
              <div className="space-y-2">
                <label className="text-[9px] font-black uppercase tracking-widest opacity-40">{t('admin.feeds.capture_selector')}</label>
                <input 
                  type="text" 
                  value={editingId ? editFeed.selector : newFeed.selector}
                  onChange={e => editingId ? setEditFeed({...editFeed, selector: e.target.value}) : setNewFeed({...newFeed, selector: e.target.value})}
                  placeholder=".post-title a"
                  className="w-full p-3 rounded-xl border border-border bg-secondary text-xs font-mono"
                />
              </div>
            )}
            <div className="md:col-span-2 pt-6">
              <button type="submit" className="btn btn-primary px-8 py-3">
                {editingId ? t('common.save') : t('admin.feeds.integrate')}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 gap-8">
        {feeds.length === 0 ? (
          <div className="py-20 premium-card border-dashed text-center flex flex-col items-center gap-4">
            <Rss className="w-12 h-12 opacity-10" />
            <p className="text-[10px] uppercase tracking-[0.5em] font-black opacity-20">{t('admin.feeds.no_pipelines')}</p>
          </div>
        ) : (
          feeds.map(feed => (
            <div key={feed.id} className={`premium-card p-6 px-10 flex items-center justify-between group transition-all duration-500 mb-6 ${!feed.isActive && 'opacity-40 grayscale'}`}>
              <div className="flex items-center gap-8 min-w-0">
                <div className={`p-4 rounded-2xl transition-all duration-500 shadow-xl ${feed.type === 'rss' ? 'bg-orange-500/10 text-orange-500' : 'bg-blue-500/10 text-blue-500'}`}>
                  {feed.type === 'rss' ? <Rss className="w-6 h-6" /> : <Globe className="w-6 h-6" />}
                </div>
                <div className="min-w-0">
                  <h3 className="text-xl font-black uppercase tracking-tight truncate leading-none mb-1">{feed.name}</h3>
                  <p className="text-[10px] opacity-30 font-mono uppercase tracking-[0.2em]">{feed.url}</p>
                </div>
              </div>

              <div className="flex items-center gap-8 flex-shrink-0">
                <div className="flex items-center gap-6 pr-8 border-r border-border">
                  <span className={`text-[10px] font-black uppercase tracking-widest ${feed.isActive ? 'text-primary' : 'opacity-20'}`}>
                    {feed.isActive ? t('admin.feeds.active') : t('admin.feeds.disabled')}
                  </span>
                  <div 
                    onClick={() => toggleFeedStatus(feed)}
                    className={`nexus-toggle ${feed.isActive ? 'active' : ''}`}
                  >
                    <div className="nexus-switch" />
                    <span className="nexus-toggle-label">
                      {feed.isActive ? 'ON' : 'OFF'}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <button onClick={() => startEdit(feed)} className="p-3 hover:bg-white/5 rounded-xl text-white/30 hover:text-white transition-all">
                    <Edit2 className="w-5 h-5" />
                  </button>
                  <a href={feed.url} target="_blank" rel="noreferrer" className="p-3 hover:bg-white/5 rounded-xl text-white/30 hover:text-white transition-all">
                    <ExternalLink className="w-5 h-5" />
                  </a>
                  <button onClick={() => handleDelete(feed.id)} className="p-3 text-white/5 hover:text-red-500 hover:bg-red-500/5 rounded-xl transition-all">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </AdminPageWrapper>
  );
}
