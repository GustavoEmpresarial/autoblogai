import { useState, useEffect } from 'react';
import { Plus, Trash2, UserCircle, Shield, Key, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import AdminPageWrapper from '../../components/AdminPageWrapper';

interface Agent {
  id: number;
  name: string;
  role: string;
  system_prompt: string;
  model_id: number;
  model_name?: string;
  provider_name?: string;
}

export default function AdminNexusAgents() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [providers, setProviders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [saving, setSaving] = useState(false);

  const [newAgent, setNewAgent] = useState({
    name: '',
    role: '',
    system_prompt: '',
    model_id: ''
  });

  const fetchData = async () => {
    try {
      const [agentsRes, providersRes] = await Promise.all([
        fetch('/api/admin/agents'),
        fetch('/api/admin/providers')
      ]);
      const agentsData = await agentsRes.json();
      const providersData = await providersRes.json();
      setAgents(agentsData);
      setProviders(providersData);
    } catch (err) {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/agents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAgent)
      });
      if (res.ok) {
        setIsAdding(false);
        setNewAgent({ name: '', role: '', system_prompt: '', model_id: '' });
        fetchData();
      }
    } catch (err) {} finally { setSaving(false); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Excluir este agente?')) return;
    try {
      const res = await fetch(`/api/admin/agents/${id}`, { method: 'DELETE' });
      if (res.ok) fetchData();
    } catch (err) {}
  };

  if (loading) return <div className="py-24 text-center opacity-50 uppercase tracking-widest text-xs"><Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" /> Mobilizando agentes…</div>;

  return (
    <AdminPageWrapper maxWidth="md">
      <div className="flex items-center justify-between mb-10">
        <div>
          <span className="category-badge text-[10px] tracking-widest text-[var(--accent)]">NEXUS AGENT REGISTRY</span>
          <h1 className="text-4xl font-black mt-1 uppercase tracking-tighter">Nexus <span className="text-white">Agents</span></h1>
          <p className="text-[10px] uppercase opacity-50 font-bold tracking-widest mt-2 italic">Independentes do Paperclip Engine</p>
        </div>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="btn btn-primary flex items-center gap-2 text-sm px-6"
        >
          {isAdding ? 'Cancelar' : <><Plus className="w-4 h-4" /> Criar Novo Agente</>}
        </button>
      </div>

      {isAdding && (
        <div className="bg-[var(--card)] border border-[var(--border)] p-10 rounded-lg mb-10 animate-fade-in shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-[var(--accent)]" />
          <h2 className="text-xs font-black uppercase tracking-widest mb-8 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[var(--accent)]" /> Personalizar Arquétipo de Agente
          </h2>
          <form onSubmit={handleAddAgent} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest opacity-60">Nome do Agente</label>
                <input type="text" required value={newAgent.name} onChange={e => setNewAgent({...newAgent, name: e.target.value})} placeholder="Ex: Editor Senior" className="w-full" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest opacity-60">Papel / Função</label>
                <input type="text" required value={newAgent.role} onChange={e => setNewAgent({...newAgent, role: e.target.value})} placeholder="Ex: Revisão e Fact-checking" className="w-full" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest opacity-60">System Prompt (Personalidade & Regras)</label>
              <textarea rows={4} required value={newAgent.system_prompt} onChange={e => setNewAgent({...newAgent, system_prompt: e.target.value})} placeholder="Instruções detalhadas para o comportamento do agente..." className="w-full bg-black/40" />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest opacity-60">Cérebro do Agente (Modelo IA)</label>
              <select required value={newAgent.model_id} onChange={e => setNewAgent({...newAgent, model_id: e.target.value})} className="w-full">
                <option value="">Selecione um modelo configurado...</option>
                {providers.map(p => (
                  <optgroup key={p.id} label={p.name}>
                    {p.keys.map((k: any) => (
                      <option key={k.id} value={k.id}>{k.name} ({k.model})</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            <button type="submit" disabled={saving} className="btn btn-primary w-full py-4 font-black uppercase tracking-[0.3em]">
              {saving ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'ATIVAR AGENTE NO NEXUS'}
            </button>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {agents.length === 0 ? (
          <div className="col-span-full py-32 bg-[var(--card)] border border-[var(--border)] border-dashed rounded-lg text-center opacity-30 uppercase tracking-[0.4em] text-xs font-black">
            Nenhum agente customizado no Nexus
          </div>
        ) : (
          agents.map(a => (
            <div key={a.id} className="bg-[var(--card)] border border-[var(--border)] p-6 rounded-lg shadow-xl hover:border-[var(--accent)] transition-all group flex flex-col h-full">
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 rounded bg-[var(--accent)]/10 text-[var(--accent)]">
                  <UserCircle className="w-6 h-6" />
                </div>
                <button onClick={() => handleDelete(a.id)} className="text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              
              <h3 className="font-black uppercase tracking-tighter text-xl leading-none mb-1">{a.name}</h3>
              <p className="text-[10px] font-black uppercase tracking-widest text-[var(--accent)] mb-4">{a.role}</p>
              
              <div className="flex-1">
                <p className="text-xs text-[var(--muted-foreground)] leading-relaxed line-clamp-3 mb-6 italic">
                  "{a.system_prompt}"
                </p>
              </div>

              <div className="pt-4 border-t border-[var(--border)] flex items-center justify-between">
                <div className="flex items-center gap-2 text-[var(--muted-foreground)]">
                  <Key className="w-3 h-3" />
                  <span className="text-[10px] font-mono uppercase tracking-tight">{a.model_name || 'Desconhecido'}</span>
                </div>
                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[8px] font-black uppercase tracking-widest">
                  <Shield className="w-2.5 h-2.5" /> {a.provider_name || 'Custom'}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
      
      <div className="mt-20 p-8 border border-[var(--border)] border-dashed rounded-lg bg-white/[0.01] flex items-center gap-6">
        <div className="p-4 rounded-full bg-blue-500/10 text-blue-500">
          <AlertCircle className="w-8 h-8" />
        </div>
        <div>
          <h4 className="font-black uppercase tracking-widest text-sm mb-1">Nota de Orquestração</h4>
          <p className="text-xs text-[var(--muted-foreground)] max-w-2xl leading-relaxed">
            Estes agentes rodam de forma nativa no pipeline do AutoBlog. Eles podem ser chamados pelo **Orchestrator** para tarefas de revisão, tradução ou curadoria, funcionando em paralelo com as rotinas do Paperclip.
          </p>
        </div>
      </div>
    </AdminPageWrapper>
  );
}
