import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Terminal, Save, Download, Loader2, MessageSquare, Zap, CheckCircle2, AlertCircle, Shield } from 'lucide-react';
import AdminPageWrapper from '../../components/AdminPageWrapper';

interface SystemPrompt {
  id: string;
  name: string;
  prompt: string;
}

export default function AdminPrompts() {
  const { t } = useTranslation();
  const [prompts, setPrompts] = useState<SystemPrompt[]>([]);
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [skillRepo, setSkillRepo] = useState('');
  const [installing, setInstalling] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ text: string, type: 'success' | 'error' } | null>(null);

  const fetchData = async () => {
    try {
      const [promptRes, settingsRes] = await Promise.all([
        fetch('/api/admin/prompts'),
        fetch('/api/admin/settings')
      ]);
      if (promptRes.ok) {
        const data = await promptRes.json();
        setPrompts(Array.isArray(data) ? data : []);
      }
      if (settingsRes.ok) {
        const data = await settingsRes.json();
        setSettings(data || {});
      }
    } catch (err) {
      console.error('Fetch failed');
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSaveGlobal = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings })
      });
      if (res.ok) {
        setStatusMsg({ text: t('admin.settings.saved'), type: 'success' });
        setTimeout(() => setStatusMsg(null), 3000);
      }
    } catch (err) {
      setStatusMsg({ text: t('admin.settings.save_error'), type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdatePrompt = async (id: string, newPrompt: string) => {
    try {
      const res = await fetch('/api/admin/prompts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, prompt: newPrompt })
      });
      if (res.ok) {
        setStatusMsg({ text: `Prompt ${id} ${t('admin.prompts.updated')}!`, type: 'success' });
        setTimeout(() => setStatusMsg(null), 3000);
      }
    } catch (err) {
      setStatusMsg({ text: t('admin.prompts.save_error'), type: 'error' });
    }
  };

  const handleInstallSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    setInstalling(true);
    try {
      const res = await fetch('/api/admin/skills/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ repo: skillRepo })
      });
      const data = await res.json();
      setStatusMsg({ text: data.message || t('admin.prompts.skill_processed'), type: res.ok ? 'success' : 'error' });
      setSkillRepo('');
    } catch (err) {
      setStatusMsg({ text: t('admin.prompts.install_error'), type: 'error' });
    } finally { 
      setInstalling(false); 
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary opacity-50" />
      </div>
    );
  }

  return (
    <AdminPageWrapper maxWidth="md">
      <section className="admin-hero">
        <div className="admin-hero-heading">
          <span className="admin-eyebrow">{t('admin.prompts.eyebrow')}</span>
          <h1>{t('admin.prompts.title')}</h1>
          <p>{t('admin.prompts.description')}</p>
        </div>
        {statusMsg && (
          <div className={`flex items-center gap-3 px-5 py-3 border rounded-xl ${
            statusMsg.type === 'success' ? 'bg-green-500/10 border-green-500/30 text-green-500' : 'bg-red-500/10 border-red-500/30 text-red-500'
          }`}>
            {statusMsg.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            <span className="text-[10px] font-black uppercase tracking-widest">{statusMsg.text}</span>
          </div>
        )}
      </section>

      {/* ─── Global Skills ─── */}
      <section className="admin-feature-panel relative overflow-hidden mb-6">
        <div className="absolute top-0 right-0 p-6 opacity-[0.03]">
          <Zap className="w-24 h-24" />
        </div>
        <div className="admin-feature-copy">
          <span className="admin-eyebrow">{t('admin.prompts.skills_label')}</span>
          <h2>{t('admin.prompts.skills_title')}</h2>
          <p style={{ fontSize: '11px', opacity: 0.5, marginBottom: '16px' }}>
            {t('admin.prompts.skills_desc')}
          </p>
          <textarea
            rows={12}
            value={settings?.global_skills || ''}
            onChange={e => setSettings({ ...settings, global_skills: e.target.value })}
            placeholder="## SKILLS&#10;- Regra 1&#10;- Regra 2..."
            className="w-full bg-black/30 border border-[var(--border)] font-mono text-xs p-5 leading-relaxed rounded-xl focus:border-primary/50 transition-all resize-y"
          />
        </div>
      </section>

      {/* ─── System Prompt ─── */}
      <section className="admin-feature-panel relative overflow-hidden mb-6">
        <div className="absolute top-0 right-0 p-6 opacity-[0.03]">
          <Shield className="w-24 h-24" />
        </div>
        <div className="admin-feature-copy">
          <span className="admin-eyebrow">{t('admin.prompts.orchestration_label')}</span>
          <h2>{t('admin.prompts.orchestration_title')}</h2>
          <p style={{ fontSize: '11px', opacity: 0.5, marginBottom: '16px' }}>
            {t('admin.prompts.orchestration_desc')}
          </p>
          <textarea
            rows={8}
            value={settings?.system_prompt || ''}
            onChange={e => setSettings({ ...settings, system_prompt: e.target.value })}
            placeholder={t('admin.settings.orchestration_placeholder')}
            className="w-full bg-black/30 border border-[var(--border)] font-mono text-xs p-5 leading-relaxed rounded-xl focus:border-primary/50 transition-all resize-y"
          />
        </div>
      </section>

      <button
        onClick={handleSaveGlobal}
        disabled={saving}
        className="btn btn-primary w-full mb-10"
      >
        {saving ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : t('admin.settings.save_all')}
      </button>

      {/* ─── Skill Installer ─── */}
      <section className="admin-feature-panel mb-6">
        <div className="admin-feature-copy">
          <span className="admin-eyebrow">{t('admin.prompts.install_skill')}</span>
          <h2>{t('admin.prompts.install_title')}</h2>
          <p style={{ fontSize: '11px', opacity: 0.5, marginBottom: '16px' }}>
            {t('admin.prompts.install_desc')}
          </p>
          <form onSubmit={handleInstallSkill} className="flex gap-3">
            <div className="relative flex-1">
              <Terminal className="absolute left-3 top-3 w-4 h-4 opacity-40" />
              <input 
                type="text" 
                value={skillRepo}
                onChange={e => setSkillRepo(e.target.value)}
                placeholder="usuario/repositorio" 
                className="w-full pl-10 pr-4 py-3 bg-black/30 border border-[var(--border)] rounded-xl text-xs font-mono focus:border-primary/50 transition-all" 
                required
              />
            </div>
            <button 
              type="submit" 
              disabled={installing}
              className="btn btn-primary"
            >
              {installing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
              {t('admin.prompts.activate')}
            </button>
          </form>
        </div>
      </section>

      {/* ─── Existing Prompt Matrix ─── */}
      {prompts.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <MessageSquare className="w-4 h-4 text-primary" />
            <h2 className="text-xs font-black uppercase tracking-widest">{t('admin.prompts.matrix_title')}</h2>
          </div>
          {prompts.map(p => (
            <div key={p.id} className="admin-feature-panel group">
              <div className="admin-feature-copy">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_var(--primary)]" />
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-widest block">{p.name}</span>
                      <span className="text-[8px] font-mono opacity-40">REF: {p.id}</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleUpdatePrompt(p.id, p.prompt)}
                    className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 text-primary rounded-lg text-[9px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all hover:bg-primary hover:text-white"
                  >
                    <Save className="w-3 h-3" /> {t('common.save')}
                  </button>
                </div>
                <textarea 
                  className="w-full bg-black/30 border border-[var(--border)] rounded-xl font-mono text-xs p-4 leading-relaxed focus:border-primary/50 transition-all resize-y"
                  rows={5}
                  value={p.prompt}
                  onChange={e => {
                    const newPrompts = prompts.map(item => item.id === p.id ? {...item, prompt: e.target.value} : item);
                    setPrompts(newPrompts);
                  }}
                />
              </div>
            </div>
          ))}
        </section>
      )}
    </AdminPageWrapper>
  );
}
