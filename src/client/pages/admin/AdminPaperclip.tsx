import { useState, useEffect } from 'react';
import { Play, Square, Loader2, Zap, Shield, Settings } from 'lucide-react';
import AdminPageWrapper from '../../components/AdminPageWrapper';

export default function AdminPaperclip() {
  const [isRunning, setIsRunning] = useState(false);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchStatus = async () => {
    try {
      const res = await fetch('/api/admin/paperclip/status');
      const data = await res.json();
      setIsRunning(data.running);
    } catch (err) {} finally { setLoading(false); }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleStart = async () => {
    setActionLoading(true);
    try {
      await fetch('/api/admin/paperclip/start', { method: 'POST' });
      setTimeout(fetchStatus, 2000);
    } catch (err) {} finally { setActionLoading(false); }
  };

  const handleStop = async () => {
    setActionLoading(true);
    try {
      await fetch('/api/admin/paperclip/stop', { method: 'POST' });
      setTimeout(fetchStatus, 1000);
    } catch (err) {} finally { setActionLoading(false); }
  };

  return (
    <AdminPageWrapper maxWidth="full">
      <div className="flex flex-col h-[calc(100vh-120px)]">
        <div className="flex items-center justify-between mb-6 px-4">
          <div>
            <span className="category-badge text-[10px] tracking-widest">AGI ORCHESTRATION</span>
            <h1 className="text-4xl font-black mt-1 uppercase tracking-tighter">Paperclip <span className="text-[var(--accent)]">Engine</span></h1>
          </div>
          
          <div className="flex items-center gap-4">
            <div className={`flex items-center gap-2 px-3 py-1 rounded-full border text-[10px] font-black uppercase tracking-widest ${isRunning ? 'bg-green-500/10 border-green-500/50 text-green-500' : 'bg-red-500/10 border-red-500/50 text-red-500'}`}>
              <div className={`w-1.5 h-1.5 rounded-full ${isRunning ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
              {isRunning ? 'Online' : 'Offline'}
            </div>
            
            {!isRunning ? (
              <button 
                onClick={handleStart} 
                disabled={actionLoading}
                className="btn btn-primary flex items-center gap-2 text-xs py-2 px-4"
              >
                {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                Iniciar Motor
              </button>
            ) : (
              <button 
                onClick={handleStop} 
                disabled={actionLoading}
                className="btn btn-secondary flex items-center gap-2 text-xs py-2 px-4 border-red-500/50 text-red-500 hover:bg-red-500/10"
              >
                {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Square className="w-4 h-4" />}
                Matar Processo
              </button>
            )}
          </div>
        </div>
        
        <div className="flex-1 bg-black rounded-lg border border-[var(--border)] overflow-hidden shadow-2xl relative">
          {isRunning ? (
            <iframe 
              src="http://localhost:3101" 
              className="w-full h-full border-none"
              title="Paperclip AGI"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-center p-20">
              <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6">
                <Zap className="w-10 h-10 text-[var(--muted-foreground)] opacity-20" />
              </div>
              <h2 className="text-xl font-black uppercase tracking-widest mb-2 opacity-50">Motor AGI Desligado</h2>
              <p className="text-sm text-[var(--muted-foreground)] max-w-sm">
                O processo do Paperclip não está rodando no servidor. Clique em "Iniciar Motor" para ativar a orquestração.
              </p>
            </div>
          )}
        </div>
      </div>
    </AdminPageWrapper>
  );
}
