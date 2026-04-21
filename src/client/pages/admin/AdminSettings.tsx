import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Shield, Database, Layout, Download, AlertCircle, CheckCircle, Loader2, FileText, Globe, Zap } from 'lucide-react';
import AdminPageWrapper from '../../components/AdminPageWrapper';

export default function AdminSettings() {
  const { t } = useTranslation();
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [backups, setBackups] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    fetchSettings();
    fetchBackups();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/admin/settings');
      if (res.ok) {
        const data = await res.json();
        setSettings(data || {});
      }
    } catch (err) {
      console.error('Settings fetch failed', err);
    } finally { 
      setLoading(false); 
    }
  };

  const fetchBackups = async () => {
    try {
      const res = await fetch('/api/admin/backups');
      if (res.ok) {
        const data = await res.json();
        setBackups(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error('Backups fetch failed', err);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings })
      });
      if (res.ok) {
        setMessage({ text: t('admin.settings.saved'), type: 'success' });
        setTimeout(() => setMessage({ text: '', type: '' }), 3000);
      }
    } catch (err) {
      setMessage({ text: t('admin.settings.save_error'), type: 'error' });
    } finally { 
      setSaving(false); 
    }
  };

  const handleBackup = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/backup', { method: 'POST' });
      if (res.ok) {
        setMessage({ text: t('admin.settings.backup_success'), type: 'success' });
        fetchBackups();
      }
    } catch (err) {
      setMessage({ text: t('admin.settings.backup_error'), type: 'error' });
    } finally { 
      setSaving(false); 
    }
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
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-10">
        <div>
          <span className="category-badge text-[10px] tracking-widest text-[var(--accent)]">{t('admin.settings.eyebrow')}</span>
          <h1 className="text-4xl font-black mt-1 uppercase tracking-tighter">{t('admin.settings.title')} <span className="text-white">{t('admin.settings.title_suffix')}</span></h1>
        </div>
        <button onClick={handleBackup} className="btn btn-secondary flex items-center gap-2 w-full sm:w-auto justify-center">
          <Download className="w-4 h-4" /> {t('admin.settings.backup_btn')}
        </button>
      </div>

      {message.text && (
        <div className={`mb-6 p-4 rounded border flex items-center gap-3 animate-fade-in ${message.type === 'success' ? 'bg-green-500/10 border-green-500/50 text-green-500' : 'bg-red-500/10 border-red-500/50 text-red-500'}`}>
          {message.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <span className="text-xs font-black uppercase tracking-widest">{message.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 pb-20">
        <div className="lg:col-span-2 space-y-10">
          <form onSubmit={handleSave} className="space-y-10">
            <section className="bg-[var(--card)] border border-[var(--border)] p-6 md:p-8 rounded-lg shadow-xl">
              <div className="flex items-center gap-3 mb-6">
                <Layout className="w-5 h-5 text-[var(--accent)]" />
                <h2 className="font-black uppercase tracking-widest text-sm">{t('admin.settings.visual_banner')}</h2>
              </div>
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest opacity-60">{t('admin.settings.portal_name')}</label>
                  <input 
                    type="text" value={settings?.blog_name || ''} 
                    onChange={e => setSettings({...settings, blog_name: e.target.value})}
                    placeholder="Ex: Nexus Tech" className="w-full bg-black/40 border-[var(--border)]" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest opacity-60">{t('admin.settings.custom_banner')}</label>
                  <textarea 
                    rows={4} value={settings?.banner_html || ''}
                    onChange={e => setSettings({...settings, banner_html: e.target.value})}
                    placeholder={t('admin.settings.banner_placeholder')} className="w-full bg-black/40 border-[var(--border)] font-mono text-xs"
                  />
                </div>
              </div>
            </section>

            <section className="bg-[var(--card)] border border-[var(--border)] p-6 md:p-8 rounded-lg shadow-xl">
              <div className="flex items-center gap-3 mb-6">
                <Globe className="w-5 h-5 text-[var(--accent)]" />
                <h2 className="font-black uppercase tracking-widest text-sm">{t('admin.settings.image_section')}</h2>
              </div>
              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-widest opacity-60">{t('admin.settings.image_mode')}</label>
                <select 
                  value={settings?.image_mode || 'curate'} 
                  onChange={e => setSettings({...settings, image_mode: e.target.value})}
                  className="w-full bg-black/40 border-[var(--border)]"
                >
                  <option value="curate">{t('admin.settings.image_curate')}</option>
                  <option value="generate">{t('admin.settings.image_generate')}</option>
                </select>
              </div>
            </section>

            <button type="submit" disabled={saving} className="btn btn-primary w-full">
              {saving ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : t('admin.settings.save_all')}
            </button>
          </form>
        </div>

        <div className="space-y-6">
          <h2 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
            <Database className="w-4 h-4 text-[var(--accent)]" /> {t('admin.settings.backups_available')}
          </h2>
          <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2 bg-black/20 p-2 rounded border border-[var(--border)]">
            {Array.isArray(backups) && backups.map((b, i) => (
              <div key={b.name || i} className="p-3 bg-[var(--card)] border border-[var(--border)] rounded flex items-center justify-between group hover:border-[var(--accent)] transition-all">
                <div className="flex items-center gap-3 min-w-0">
                  <FileText className="w-4 h-4 text-[var(--muted-foreground)] flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[9px] font-black tracking-tight truncate w-full">{b.name || t('admin.settings.no_name')}</p>
                    <p className="text-[7px] opacity-50 uppercase">
                      {b.date ? new Date(b.date).toLocaleString() : t('admin.settings.unknown_date')}
                    </p>
                  </div>
                </div>
                <span className="text-[8px] font-bold opacity-50 group-hover:text-[var(--accent)] flex-shrink-0">
                  {b.size ? (b.size / 1024).toFixed(1) : '0'} KB
                </span>
              </div>
            ))}
            {(!Array.isArray(backups) || backups.length === 0) && (
              <p className="text-[10px] opacity-50 italic text-center py-10">{t('admin.settings.no_backups')}</p>
            )}
          </div>
        </div>
      </div>
    </AdminPageWrapper>
  );
}
