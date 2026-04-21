import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Layout, Plus, Trash2, Edit2, Save, X, Megaphone, CheckCircle, AlertCircle, Loader2, Eye } from 'lucide-react';
import AdminPageWrapper from '../../components/AdminPageWrapper';

interface Ad {
  id: number;
  name: string;
  html_content: string;
  position: string;
  isActive: number;
}

export default function AdminAds() {
  const { t } = useTranslation();
  const [ads, setAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [newAd, setNewAd] = useState({ name: '', html_content: '', position: 'sidebar' });
  const [editAd, setEditAd] = useState({ name: '', html_content: '', position: 'sidebar', isActive: 1 });
  const [message, setMessage] = useState({ text: '', type: '' });
  const [previewId, setPreviewId] = useState<number | null>(null);

  useEffect(() => {
    fetchAds();
  }, []);

  const fetchAds = async () => {
    try {
      const res = await fetch('/api/admin/ads');
      if (res.ok) {
        const data = await res.json();
        setAds(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error('Fetch error');
    } finally {
      setLoading(false);
    }
  };

  const handleAddAd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/ads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAd)
      });
      if (res.ok) {
        setMessage({ text: t('admin.ads.success'), type: 'success' });
        setNewAd({ name: '', html_content: '', position: 'sidebar' });
        setIsAdding(false);
        fetchAds();
        setTimeout(() => setMessage({ text: '', type: '' }), 3000);
      }
    } catch (err) {
      setMessage({ text: t('admin.ads.error'), type: 'error' });
    }
  };

  const handleUpdateAd = async (id: number) => {
    try {
      const res = await fetch(`/api/admin/ads/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editAd)
      });
      if (res.ok) {
        setMessage({ text: t('admin.ads.update_success'), type: 'success' });
        setEditingId(null);
        fetchAds();
        setTimeout(() => setMessage({ text: '', type: '' }), 3000);
      }
    } catch (err) {
      setMessage({ text: t('admin.ads.update_error'), type: 'error' });
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm(t('admin.ads.confirm_delete'))) return;
    try {
      await fetch(`/api/admin/ads/${id}`, { method: 'DELETE' });
      fetchAds();
    } catch (err) {
      console.error('Delete error');
    }
  };

  const startEdit = (ad: Ad) => {
    setEditingId(ad.id);
    setEditAd({
      name: ad.name,
      html_content: ad.html_content,
      position: ad.position,
      isActive: ad.isActive
    });
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--accent)] opacity-50" />
      </div>
    );
  }

  return (
    <AdminPageWrapper maxWidth="sm">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-10">
        <div>
          <span className="category-badge text-[10px] tracking-widest text-[var(--accent)]">{t('admin.ads.eyebrow')}</span>
          <h1 className="text-4xl font-black mt-1 uppercase tracking-tighter">{t('admin.ads.title')}</h1>
          <p className="text-[var(--muted-foreground)] mt-2 text-[10px] uppercase tracking-widest font-bold opacity-60">{t('admin.ads.description')}</p>
        </div>
        <button 
          onClick={() => { setIsAdding(!isAdding); setEditingId(null); }}
          className="btn btn-primary flex items-center gap-2 px-8 py-4 rounded-xl shadow-2xl shadow-red-900/20"
        >
          {isAdding ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {isAdding ? t('common.cancel') : t('admin.ads.new_ad')}
        </button>
      </div>

      {message.text && (
        <div className={`mb-8 p-5 rounded-xl border flex items-center gap-4 animate-fade-in ${message.type === 'success' ? 'bg-green-500/10 border-green-500/40 text-green-500' : 'bg-red-500/10 border-red-500/40 text-red-500'}`}>
          {message.type === 'success' ? <CheckCircle className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
          <span className="text-xs font-black uppercase tracking-widest">{message.text}</span>
        </div>
      )}

      {(isAdding || editingId !== null) && (
        <div className="bg-[var(--card)] border border-[var(--border)] p-10 rounded-2xl mb-12 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-yellow-500 to-transparent" />
          <h2 className="text-xs font-black uppercase tracking-widest mb-8 flex items-center gap-3">
            <Megaphone className="w-4 h-4 text-yellow-500" />
            {editingId ? t('admin.ads.edit_campaign') : t('admin.ads.new_campaign')}
          </h2>
          
          <form onSubmit={editingId ? (e) => { e.preventDefault(); handleUpdateAd(editingId); } : handleAddAd} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60">{t('admin.ads.campaign_id')}</label>
                <input 
                  type="text" required
                  value={editingId ? editAd.name : newAd.name}
                  onChange={e => editingId ? setEditAd({...editAd, name: e.target.value}) : setNewAd({...newAd, name: e.target.value})}
                  placeholder="Ex: Google AdSense Sidebar"
                  className="w-full bg-black/40 border-[var(--border)] rounded-xl py-4 px-5 text-sm"
                />
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60">{t('admin.ads.position')}</label>
                <select 
                  value={editingId ? editAd.position : newAd.position}
                  onChange={e => editingId ? setEditAd({...editAd, position: e.target.value}) : setNewAd({...newAd, position: e.target.value})}
                  className="w-full bg-black/40 border-[var(--border)] rounded-xl py-4 px-5 text-sm"
                >
                  <option value="top">{t('admin.ads.position_top')}</option>
                  <option value="sidebar">{t('admin.ads.position_sidebar')}</option>
                  <option value="between_posts">{t('admin.ads.position_between')}</option>
                </select>
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60">{t('admin.ads.html_code')}</label>
              <textarea 
                required
                rows={6}
                value={editingId ? editAd.html_content : newAd.html_content}
                onChange={e => editingId ? setEditAd({...editAd, html_content: e.target.value}) : setNewAd({...newAd, html_content: e.target.value})}
                placeholder="<ins class='adsbygoogle' ...></ins>"
                className="w-full bg-black/40 border-[var(--border)] rounded-xl py-4 px-5 text-sm font-mono leading-relaxed"
              />
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-[var(--border)]">
              {editingId && (
                <div className="flex items-center gap-3">
                  <label className="text-[10px] font-black uppercase tracking-widest opacity-60">{t('admin.ads.status')}:</label>
                  <button 
                    type="button"
                    onClick={() => setEditAd({...editAd, isActive: editAd.isActive ? 0 : 1})}
                    className={`px-4 py-2 rounded-lg text-[8px] font-black uppercase tracking-widest transition-all ${editAd.isActive ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}`}
                  >
                    {editAd.isActive ? t('common.active') : t('common.paused')}
                  </button>
                </div>
              )}
              <div className="flex-1" />
              <button type="submit" className="btn btn-primary bg-yellow-600 hover:bg-yellow-700 w-full md:w-auto px-12 py-5 uppercase tracking-[0.3em] font-black rounded-xl shadow-xl shadow-yellow-900/20 transition-all">
                {editingId ? t('admin.ads.save_changes') : t('admin.ads.publish')}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6">
        {ads.length === 0 ? (
          <div className="py-32 bg-[var(--card)] border border-dashed border-[var(--border)] rounded-3xl text-center flex flex-col items-center gap-4 group">
            <div className="p-4 rounded-full bg-white/5 opacity-20 group-hover:opacity-40 transition-opacity">
              <Megaphone className="w-8 h-8 text-yellow-500" />
            </div>
            <p className="text-[10px] uppercase tracking-[0.4em] font-black opacity-30">{t('admin.ads.no_campaigns')}</p>
          </div>
        ) : (
          ads.map(ad => (
            <div key={ad.id} className="bg-[var(--card)] border border-[var(--border)] p-6 rounded-2xl hover:border-yellow-500/40 transition-all group shadow-lg">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                <div className="flex items-center gap-6">
                  <div className={`p-4 rounded-xl transition-all ${ad.isActive ? 'bg-yellow-500/10 text-yellow-500 shadow-[0_0_15px_rgba(234,179,8,0.1)]' : 'bg-white/5 text-[var(--muted-foreground)]'}`}>
                    <Layout className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-3">
                      <h3 className="font-black uppercase tracking-widest text-base">{ad.name}</h3>
                      <span className={`px-2 py-0.5 rounded text-[7px] font-black uppercase tracking-tighter ${ad.isActive ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                        {ad.isActive ? t('common.online') : t('common.paused')}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 mt-2">
                      <span className="text-[10px] text-[var(--muted-foreground)] font-black uppercase tracking-widest opacity-60">Posição: {ad.position}</span>
                      <span className="text-[10px] text-[var(--muted-foreground)] opacity-40">ID: #{ad.id}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <button onClick={() => setPreviewId(previewId === ad.id ? null : ad.id)} className="flex-1 sm:flex-none p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all flex items-center justify-center gap-2">
                    <Eye className="w-4 h-4" /> <span className="sm:hidden text-[10px] font-black uppercase">{t('common.preview')}</span>
                  </button>
                  <button onClick={() => startEdit(ad)} className="flex-1 sm:flex-none p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all flex items-center justify-center gap-2">
                    <Edit2 className="w-4 h-4" /> <span className="sm:hidden text-[10px] font-black uppercase">{t('common.edit')}</span>
                  </button>
                  <button onClick={() => handleDelete(ad.id)} className="flex-1 sm:flex-none p-3 bg-red-500/5 hover:bg-red-500/20 text-red-500 rounded-xl transition-all flex items-center justify-center gap-2">
                    <Trash2 className="w-4 h-4" /> <span className="sm:hidden text-[10px] font-black uppercase">{t('common.remove')}</span>
                  </button>
                </div>
              </div>

              {previewId === ad.id && (
                <div className="mt-8 p-6 bg-black/40 border border-[var(--border)] rounded-xl animate-fade-in overflow-hidden">
                   <h4 className="text-[9px] font-black uppercase tracking-widest opacity-40 mb-4">{t('admin.ads.render_preview')}:</h4>
                   <div className="bg-white/5 p-4 rounded overflow-auto max-h-[300px]">
                      <div dangerouslySetInnerHTML={{ __html: ad.html_content }} />
                   </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </AdminPageWrapper>
  );
}
