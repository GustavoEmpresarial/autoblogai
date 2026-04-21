import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Activity, 
  RefreshCw, 
  CheckCircle, 
  AlertCircle, 
  Database, 
  ExternalLink,
  Newspaper,
  Trash2
} from 'lucide-react';
import AdminPageWrapper from '../../components/AdminPageWrapper';

export default function AdminGenerate() {
  const { t } = useTranslation();
  const [status, setStatus] = useState<"idle" | "running" | "error">("idle");
  const [autopilotEnabled, setAutopilotEnabled] = useState(false);
  const [activeLogs, setActiveLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tokenStats, setTokenStats] = useState({ input: 0, output: 0 });

  const fetchStatus = async () => {
    try {
      const res = await fetch('/api/admin/settings');
      if (res.ok) {
        const data = await res.json();
        setAutopilotEnabled(data.autopilot_enabled === 'true');
      }

      const logsRes = await fetch('/api/admin/logs');
      if (logsRes.ok) setActiveLogs(await logsRes.json());

      const tokenRes = await fetch('/api/admin/stats/tokens');
      if (tokenRes.ok) setTokenStats(await tokenRes.json());

    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    
    const eventSource = new EventSource('/api/admin/stream');
    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setActiveLogs(prev => {
        const exists = prev.find(l => l.id === data.id);
        if (exists) {
          return prev.map(l => l.id === data.id ? { ...l, status: data.status, updated_at: data.timestamp } : l);
        } else {
          return [{ id: data.id, topic: data.topic, status: data.status, created_at: data.timestamp }, ...prev];
        }
      });
    };

    const interval = setInterval(fetchStatus, 30000);
    return () => {
      eventSource.close();
      clearInterval(interval);
    };
  }, []);

  const toggleAutopilot = async () => {
    try {
      const res = await fetch('/api/admin/settings/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: !autopilotEnabled })
      });
      if (res.ok) setAutopilotEnabled(!autopilotEnabled);
    } catch (err) {}
  };

  const triggerCuration = async () => {
    setStatus("running");
    try {
      const res = await fetch('/api/admin/scheduler/trigger', { method: 'POST' });
      if (!res.ok) setStatus("error");
      setTimeout(() => setStatus("idle"), 3000);
    } catch (err) {
      setStatus("error");
    }
  };

  const cleanDb = async () => {
    if (!confirm(t('admin.autopilot.confirm_clean'))) return;
    setStatus("running");
    try {
      await fetch('/api/admin/clean-db', { method: 'POST' });
      setActiveLogs([]);
      setStatus("idle");
    } catch (err) {
      setStatus("error");
    }
  };

  return (
    <AdminPageWrapper maxWidth="lg">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 mb-8 animate-reveal">
        <div className="space-y-2">
          <span className="category-badge">{t('admin.autopilot.subtitle')}</span>
          <h1 className="title-md">{t('admin.autopilot.title')}</h1>
          <p className="text-muted text-xs font-black tracking-widest uppercase opacity-40">{t('admin.autopilot.orchestrating')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto">
          <div className="premium-card p-3 px-6 flex items-center gap-8 shadow-2xl border-primary/20 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-primary" />
            <div className="flex flex-col">
              <h2 className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 mb-1">{t('admin.autopilot.neural_engine')}</h2>
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${autopilotEnabled ? 'bg-primary animate-pulse shadow-[0_0_10px_var(--primary)]' : 'bg-muted'}`} />
                <p className={`text-[10px] font-black uppercase tracking-widest ${autopilotEnabled ? 'text-primary' : 'opacity-40'}`}>
                  {autopilotEnabled ? t('admin.autopilot.active') : t('common.offline')}
                </p>
              </div>
            </div>
            <div 
              onClick={toggleAutopilot}
              className={`nexus-toggle ${autopilotEnabled ? 'active' : ''}`}
            >
              <div className="nexus-switch" />
              <span className="nexus-toggle-label">
                {autopilotEnabled ? 'ON' : 'OFF'}
              </span>
            </div>
          </div>

          <div className="flex gap-2">
            <div className="premium-card py-3 px-5 flex items-center gap-6 border-border">
              <div className="flex flex-col">
                <p className="text-[8px] font-black uppercase tracking-widest opacity-30 mb-1">{t('admin.autopilot.input_tokens')}</p>
                <p className="text-sm font-black tabular-nums">{tokenStats.input.toLocaleString()}</p>
              </div>
              <div className="w-[1px] h-8 bg-border opacity-20" />
              <div className="flex flex-col">
                <p className="text-[8px] font-black uppercase tracking-widest opacity-30 mb-1">{t('admin.autopilot.output_tokens')}</p>
                <p className="text-sm font-black tabular-nums">{tokenStats.output.toLocaleString()}</p>
              </div>
            </div>
          </div>

          <div className="flex gap-4">
            <button 
              onClick={triggerCuration}
              disabled={status === "running"}
              className="btn btn-primary"
            >
              {status === "running" ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Activity className="w-5 h-5" />}
              {status === "running" ? t('common.processing') : t('admin.autopilot.force_synapse')}
            </button>
            <button 
              onClick={cleanDb}
              disabled={status === "running"}
              className="btn btn-secondary"
            >
              <Trash2 className="w-5 h-5" />
              {t('admin.autopilot.clean_vault')}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <div className="relative animate-reveal">
          <div className="absolute -inset-20 bg-primary/5 blur-[120px] rounded-full pointer-events-none" />
          <div className="premium-card relative p-4 backdrop-blur-2xl">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-primary animate-ping" />
                <h2 className="text-sm font-black uppercase tracking-tighter">{t('admin.autopilot.webhook_stream')} <span className="text-muted opacity-30 ml-2 font-mono text-[9px] tracking-widest">({t('admin.autopilot.live_feed')})</span></h2>
              </div>
              <div className="text-[8px] font-black uppercase tracking-widest px-3 py-1 bg-secondary border border-border rounded-lg opacity-60 flex items-center gap-2">
                <div className="w-1 h-1 rounded-full bg-green-500" />
                {t('admin.autopilot.active')}
              </div>
            </div>

            <div className="space-y-3 max-h-[700px] overflow-y-auto pr-2">
              {activeLogs.map((log, i) => (
                <div key={log.id || i} className={`p-4 px-6 border rounded-2xl transition-all duration-500 flex flex-col gap-4 animate-reveal ${
                  log.status === 'error' || log.status === 'failed' ? 'bg-red-500/5 border-red-500/20' : 
                  log.status === 'success' ? 'bg-green-500/5 border-green-500/20' : 
                  'bg-[#111] border-white/5'
                }`}>
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className={`p-2 rounded-xl ${
                        log.status === 'error' || log.status === 'failed' ? 'text-red-600 bg-red-600/10' : 
                        log.status === 'success' ? 'text-green-600 bg-green-600/10' : 
                        'text-white/40 bg-white/5'
                      }`}>
                        <Activity className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-black uppercase tracking-tight truncate text-white leading-none mb-1">{log.topic}</p>
                        <p className="text-[9px] opacity-30 font-mono uppercase tracking-[0.2em]">{new Date(log.created_at || log.timestamp).toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-lg ${
                        log.status === 'error' || log.status === 'failed' ? 'bg-red-600 text-white' : 
                        log.status === 'api_limit' ? 'bg-orange-500 text-white' :
                        log.status === 'success' ? 'bg-green-600 text-white' : 
                        'bg-primary text-white shadow-[0_0_15px_rgba(var(--primary-rgb),0.2)]'
                      }`}>
                        {log.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                  
                  {log.agent_trace && (
                    <div className="pl-12 pr-2 pt-4 border-t border-white/5">
                      <div className="flex flex-col gap-2">
                        {(() => {
                          try {
                            const trace = typeof log.agent_trace === 'string' ? JSON.parse(log.agent_trace) : log.agent_trace;
                            return trace.map((tr: any, idx: number) => (
                              <div key={idx} className="flex flex-col gap-3 group/trace border-b border-white/5 pb-3 last:border-0 last:pb-0">
                                <div className="flex items-center gap-4 text-[10px] font-mono">
                                  <span className="opacity-20 flex-shrink-0">{new Date(tr.timestamp).toLocaleTimeString()}</span>
                                  <span className={`px-2 py-0.5 rounded-md uppercase font-black tracking-widest text-[8px] flex-shrink-0 ${
                                    tr.agent === 'System' ? 'bg-blue-500/10 text-blue-400' :
                                    tr.agent === 'Nexus Prime' ? 'bg-purple-500/10 text-purple-400' :
                                    tr.agent === 'Nexus Brain' ? 'bg-emerald-500/10 text-emerald-400' :
                                    tr.agent === 'ImageArchitect' ? 'bg-orange-500/10 text-orange-400' :
                                    tr.agent === 'Ingestor' ? 'bg-pink-500/10 text-pink-400' :
                                    'bg-white/5 text-white/40'
                                  }`}>{tr.agent}</span>
                                  <span className="text-white font-bold opacity-80">{tr.action}</span>
                                </div>
                                
                                {tr.data && Object.keys(tr.data).length > 0 && (
                                  <div className="ml-12 p-5 bg-black/60 rounded-2xl border border-white/5 font-mono text-[9px] leading-relaxed overflow-x-auto shadow-2xl">
                                    {tr.data.query && (
                                      <div className="mb-4 flex items-start gap-3">
                                        <span className="text-primary font-black">❯_</span>
                                        <div>
                                          <span className="opacity-40 uppercase tracking-widest mr-2">Research Query:</span>
                                          <span className="text-white border-b border-primary/20">{tr.data.query}</span>
                                        </div>
                                      </div>
                                    )}
                                    {tr.data.raw_data ? (
                                      <div className="space-y-4">
                                        <div className="flex items-center gap-2 mb-2">
                                          <span className="text-emerald-500 font-black">❯_</span>
                                          <span className="opacity-40 uppercase tracking-widest">Web Findings ({tr.data.results_count}):</span>
                                        </div>
                                        <div className="grid grid-cols-1 gap-3">
                                          {tr.data.raw_data.slice(0, 3).map((res: any, rIdx: number) => (
                                            <div key={rIdx} className="pl-4 border-l border-emerald-500/30 py-1 hover:bg-white/5 transition-all rounded-r-lg group/res">
                                              <p className="text-white/90 font-bold mb-0.5 group-hover/res:text-primary transition-colors">{res.title}</p>
                                              <p className="opacity-30 text-[8px] truncate">{res.url}</p>
                                            </div>
                                          ))}
                                        </div>
                                        {tr.data.results_count > 3 && <p className="opacity-20 text-[8px] mt-2 italic pl-6">+ {tr.data.results_count - 3} additional sources analyzed.</p>}
                                      </div>
                                    ) : (
                                      <div className="flex flex-col gap-2">
                                        <div className="flex items-center gap-2 opacity-40 uppercase tracking-widest mb-1">
                                          <span className="text-white/60 font-black">❯_</span>
                                          <span>Event Metadata:</span>
                                        </div>
                                        <pre className="text-white/40 whitespace-pre-wrap max-h-48 overflow-y-auto scrollbar-hide bg-white/5 p-3 rounded-lg border border-white/5">
                                          {JSON.stringify(tr.data, null, 2)}
                                        </pre>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            ));
                          } catch (e) {
                            return null;
                          }
                        })()}
                      </div>
                    </div>
                  )}
                </div>
              ))}
              {activeLogs.length === 0 && (
                <div className="py-20 text-center opacity-20 uppercase tracking-[0.2em] text-xs font-bold">{t('admin.autopilot.no_activity')}</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminPageWrapper>
  );
}
