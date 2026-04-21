import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Terminal, Clock, Shield, Search, FileText, ChevronDown, ChevronUp, Cpu, Database, Zap } from 'lucide-react';
import AdminPageWrapper from '../../components/AdminPageWrapper';

interface LogEntry {
  id: number;
  topic: string;
  raw_content: string;
  agent_trace: string;
  status: string;
  created_at: string;
}

export default function AdminLogs() {
  const { t } = useTranslation();
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const res = await fetch('/api/admin/logs');
      if (res.ok) {
        const data = await res.json();
        setLogs(data);
      }
    } catch (err) {
      console.error('Fetch error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminPageWrapper maxWidth="md">
      <div className="mb-10">
        <span className="category-badge text-[10px] tracking-widest text-[var(--accent)]">{t('admin.logs.eyebrow')}</span>
        <h1 className="text-4xl font-black mt-1 uppercase tracking-tighter">{t('admin.logs.title')} <span className="text-white">{t('admin.logs.title_suffix')}</span></h1>
        <p className="text-[var(--muted-foreground)] mt-2 text-xs uppercase tracking-widest font-bold opacity-60">{t('admin.logs.description')}</p>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="py-20 text-center opacity-30 animate-pulse">{t('admin.logs.loading')}</div>
        ) : logs.length === 0 ? (
          <div className="py-20 text-center opacity-30 border border-dashed border-[var(--border)] rounded-2xl">
            {t('admin.logs.no_logs')}
          </div>
        ) : (
          logs.map(log => {
            const trace = JSON.parse(log.agent_trace || '[]');
            return (
              <div key={log.id} className="bg-[var(--card)] border border-[var(--border)] rounded-2xl overflow-hidden hover:border-[var(--accent)]/30 transition-all shadow-xl">
                <div 
                  className="p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 cursor-pointer"
                  onClick={() => setExpanded(expanded === log.id ? null : log.id)}
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-xl ${log.status === 'success' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                      <Terminal className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-base leading-tight">{log.topic}</h3>
                      <div className="flex items-center gap-3 mt-1.5">
                        <span className="flex items-center gap-1 text-[9px] font-black uppercase tracking-widest opacity-40"><Clock className="w-3 h-3" /> {new Date(log.created_at).toLocaleString()}</span>
                        <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full ${log.status === 'success' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                          {log.status}
                        </span>
                      </div>
                    </div>
                  </div>
                  {expanded === log.id ? <ChevronUp className="w-5 h-5 opacity-40" /> : <ChevronDown className="w-5 h-5 opacity-40" />}
                </div>

                {expanded === log.id && (
                  <div className="p-8 bg-black/40 border-t border-[var(--border)] animate-in slide-in-from-top-4 duration-300">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                      {/* Left: Raw Content */}
                      <div>
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-[var(--accent)] mb-4 flex items-center gap-2">
                          <Database className="w-4 h-4" /> {t('admin.logs.raw_capture')}
                        </h4>
                        <div className="bg-black/40 p-5 rounded-xl border border-white/5 h-[400px] overflow-y-auto text-[11px] leading-relaxed font-mono opacity-70 whitespace-pre-wrap">
                          {log.raw_content || t('admin.logs.no_raw')}
                        </div>
                      </div>

                      {/* Right: Agent Trace */}
                      <div>
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-blue-500 mb-4 flex items-center gap-2">
                          <Cpu className="w-4 h-4" />{t('admin.logs.agent_dialogue')}
                        </h4>
                        <div className="space-y-3 h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                          {trace.map((t: any, i: number) => (
                            <div key={i} className="p-4 bg-white/5 rounded-xl border border-white/5 relative overflow-hidden group">
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                  <span className="text-[9px] font-black text-[var(--accent)] uppercase tracking-tighter">{t.agent}</span>
                                  <span className="text-[8px] opacity-30 font-mono">{t.timestamp.split('T')[1].split('.')[0]}</span>
                                </div>
                                <span className="text-[8px] font-black uppercase opacity-40 px-1.5 py-0.5 bg-black/40 rounded border border-white/5">{t.action}</span>
                              </div>
                              <div className="text-[10px] text-white/80 leading-relaxed font-mono">
                                {typeof t.data === 'string' ? t.data : JSON.stringify(t.data, null, 2)}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </AdminPageWrapper>
  );
}
