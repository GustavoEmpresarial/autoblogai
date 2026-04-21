import { useState } from 'react';
import { Database, Edit2, ChevronDown, ChevronUp, Trash2, Save, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Provider, ProviderKey } from '../../../types/providers';
import KeyItem from './KeyItem';
import KeyForm from './KeyForm';

interface ProviderCardProps {
  provider: Provider;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onUpdate: (provider: Provider) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  onDeleteKey: (id: number) => Promise<void>;
  onUpdateKey: (key: ProviderKey) => Promise<void>;
  onAddKey: (providerId: number, keyData: any) => Promise<void>;
  isSaving: boolean;
}

export default function ProviderCard({
  provider: p,
  isExpanded,
  onToggleExpand,
  onUpdate,
  onDelete,
  onDeleteKey,
  onUpdateKey,
  onAddKey,
  isSaving
}: ProviderCardProps) {
  const { t } = useTranslation();
  const [editingProvider, setEditingProvider] = useState<Provider | null>(null);

  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProvider) {
      await onUpdate(editingProvider);
      setEditingProvider(null);
    }
  };

  return (
    <div className="premium-card p-0 overflow-hidden group transition-all duration-500 hover:shadow-2xl border-white/5 bg-[#111] mb-6">
      <div className="px-8 py-6 flex items-center justify-between gap-6">
        <div className="flex items-center gap-6 flex-1 min-w-0">
          <div className="p-4 rounded-2xl bg-white/5 text-primary group-hover:bg-primary group-hover:text-white transition-all duration-500 shadow-xl flex-shrink-0">
            <Database className="w-6 h-6" />
          </div>
          <div className="min-w-0 flex-1">
            {editingProvider?.id === p.id ? (
              <form onSubmit={handleUpdateSubmit} className="flex gap-4 items-end animate-reveal">
                <div className="flex-1 space-y-2">
                  <input
                    type="text"
                    value={editingProvider.name}
                    onChange={(e) => setEditingProvider({ ...editingProvider, name: e.target.value })}
                    className="w-full text-sm p-3 bg-[#1a1a1a] text-white rounded-xl border border-white/10"
                  />
                  <input
                    type="text"
                    value={editingProvider.baseUrl}
                    onChange={(e) => setEditingProvider({ ...editingProvider, baseUrl: e.target.value })}
                    className="w-full text-xs p-2 bg-[#1a1a1a] text-white/40 font-mono rounded-xl border border-white/10"
                  />
                </div>
                <div className="flex gap-2 mb-2">
                  <button type="submit" className="p-3 text-green-500 hover:bg-green-500/10 rounded-xl transition-all">
                    <Save className="w-6 h-6" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingProvider(null)}
                    className="p-3 text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </form>
            ) : (
              <>
                <h3 className="text-xl font-black uppercase tracking-tight truncate mb-1 text-white">{p.name}</h3>
                <p className="text-[10px] font-mono text-white/20 uppercase tracking-[0.2em] truncate">{p.baseUrl}</p>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-6 flex-shrink-0">
          <div className="bg-white/5 px-6 py-3 rounded-2xl border border-white/10 flex flex-col items-center min-w-[100px] transition-all group-hover:border-primary/40 shadow-inner">
            <div className="text-3xl font-black tabular-nums leading-none mb-1 text-white">{p.keys.length}</div>
            <div className="text-[9px] uppercase tracking-widest font-black text-white/50">{t('admin.providers.keys')}</div>
          </div>

          <div className="flex items-center gap-3">
            {!editingProvider && (
              <button
                onClick={() => setEditingProvider(p)}
                className="p-3 hover:bg-white/10 rounded-xl text-white/60 hover:text-white transition-all"
              >
                <Edit2 className="w-6 h-6" />
              </button>
            )}
            <button
              onClick={onToggleExpand}
              className={`p-3 hover:bg-white/10 rounded-xl transition-all ${isExpanded ? 'text-primary bg-primary/20' : 'text-white/60'}`}
            >
              {isExpanded ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
            </button>
            <button
              onClick={() => onDelete(p.id)}
              className="p-3 text-white/30 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
            >
              <Trash2 className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>

      {isExpanded && (
        <div className="p-6 bg-secondary/50 border-t border-border animate-reveal grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-4">
            <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary mb-4">
              {t('admin.providers.active_keys')}
            </h4>
            <div className="grid grid-cols-1 gap-4">
              {p.keys.map((k) => (
                <KeyItem
                  key={k.id}
                  providerKey={k}
                  onUpdate={onUpdateKey}
                  onDelete={() => onDeleteKey(k.id)}
                />
              ))}
            </div>
          </div>

          <KeyForm
            providerId={p.id}
            onAdd={(keyData) => onAddKey(p.id, keyData)}
            isSaving={isSaving}
          />
        </div>
      )}
    </div>
  );
}
