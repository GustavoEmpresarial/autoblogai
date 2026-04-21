import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ExternalLink, RefreshCw, Monitor, Database } from 'lucide-react';
import AdminPageWrapper from '../../components/AdminPageWrapper';

export default function AdminNotebook() {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if the service is up
    const checkService = async () => {
      try {
        await fetch('http://localhost:8502', { mode: 'no-cors' });
        setLoading(false);
      } catch (err) {
        // Still loading or error
        setTimeout(checkService, 2000);
      }
    };
    checkService();
  }, []);

  return (
    <AdminPageWrapper maxWidth="full">
      <section className="mb-6">
        <div className="flex items-center justify-between gap-6 flex-wrap">
          <div>
            <h1 className="text-3xl font-black uppercase tracking-tighter text-white leading-none mb-2">{t('admin.notebook.title')}</h1>
            <p className="text-xs font-black uppercase tracking-widest text-white/30">{t('admin.notebook.description')}</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex flex-col items-end">
              <span className="text-[10px] font-mono text-white/20 uppercase tracking-widest">ENDPOINT</span>
              <span className="text-xs font-mono text-primary font-bold">http://localhost:8502</span>
            </div>
          </div>
        </div>
      </section>

      <section className="premium-card p-0 overflow-hidden flex flex-col border-white/5 bg-[#0a0a0a] shadow-2xl min-h-[85vh]">
        <div className="px-8 py-5 border-b border-white/5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 bg-black/40 backdrop-blur-xl">
          <div className="flex items-center gap-6">
            <div className="p-3 rounded-2xl bg-primary/10 text-primary shadow-xl border border-primary/20">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-black uppercase tracking-widest text-white leading-none mb-1">Open Notebook LM</h2>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_#22c55e]" />
                <span className="text-[9px] font-black uppercase tracking-[0.2em] text-white/30">{t('admin.notebook.synced')}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <a
              href="http://localhost:8502"
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary px-6 py-2.5 text-[10px] font-black tracking-widest border-white/10 hover:bg-white/5 shadow-xl"
            >
              <ExternalLink className="w-4 h-4 text-primary" />
              {t('admin.notebook.open_external')}
            </a>
          </div>
        </div>

        <div className="relative w-full bg-[#0a0a0a] border-t border-white/5" style={{ height: 'calc(100vh - 280px)' }}>
          {loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center z-10 bg-[#0a0a0a]">
              <RefreshCw className="w-10 h-10 text-primary animate-spin mb-4" />
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40">{t('admin.notebook.starting')}</p>
            </div>
          )}

          <iframe
            src="http://localhost:8502/?embed=true"
            className="w-full h-full"
            style={{ border: 'none', background: '#0a0a0a' }}
            title="Open Notebook LM"
            onLoad={() => setLoading(false)}
          />
        </div>

        <div className="px-8 py-4 border-t border-white/5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 bg-black/40">
          <div className="flex flex-wrap items-center gap-6">
            <span className="text-[9px] font-black uppercase text-white/30 tracking-widest flex items-center gap-2">
              <Monitor className="w-4 h-4 text-primary/40" /> REST API: localhost:5055
            </span>
            <span className="text-[9px] font-black uppercase text-white/30 tracking-widest flex items-center gap-2">
              <Database className="w-4 h-4 text-primary/40" /> DB: SurrealDB @ 8001
            </span>
          </div>
          <div className="text-[9px] font-black uppercase text-white/20 tracking-widest bg-white/5 px-4 py-1.5 rounded-full border border-white/5">
            Integrated Vault: /app/data {'->'} ./obsidian_vault
          </div>
        </div>
      </section>
    </AdminPageWrapper>
  );
}
