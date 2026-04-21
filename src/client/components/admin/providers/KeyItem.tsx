import { useState } from 'react';
import { Shield, Edit2, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ProviderKey } from '../../../types/providers';

interface KeyItemProps {
  providerKey: ProviderKey;
  onUpdate: (key: ProviderKey) => Promise<void>;
  onDelete: () => Promise<void>;
}

export default function KeyItem({ providerKey: k, onUpdate, onDelete }: KeyItemProps) {
  const { t } = useTranslation();
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState(k);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    await onUpdate(editData);
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div className="p-6 bg-background border border-primary/30 rounded-2xl animate-reveal">
        <form onSubmit={handleUpdate} className="grid grid-cols-1 gap-4">
          <input
            type="text"
            value={editData.name}
            onChange={(e) => setEditData({ ...editData, name: e.target.value })}
            className="w-full p-2 bg-secondary text-sm border border-border rounded-lg"
            placeholder="Name"
          />
          <div className="grid grid-cols-2 gap-4">
            <input
              type="text"
              value={editData.model}
              onChange={(e) => setEditData({ ...editData, model: e.target.value })}
              className="w-full p-2 bg-secondary text-xs font-mono border border-border rounded-lg"
              placeholder="Model"
            />
            <input
              type="password"
              value={editData.apiKey}
              onChange={(e) => setEditData({ ...editData, apiKey: e.target.value })}
              className="w-full p-2 bg-secondary text-xs font-mono border border-border rounded-lg"
              placeholder="Key"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[8px] font-black uppercase tracking-widest opacity-30">Limite de Tokens</label>
            <input
              type="number"
              value={editData.token_limit}
              onChange={(e) => setEditData({ ...editData, token_limit: parseInt(e.target.value) || 0 })}
              className="w-full p-2 bg-secondary text-xs font-mono border border-border rounded-lg"
            />
          </div>
          <div className="flex gap-4 justify-end pt-2">
            <button type="submit" className="text-[10px] font-black text-green-500 uppercase tracking-widest hover:underline">
              {t('common.save')}
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="text-[10px] font-black text-red-500 uppercase tracking-widest hover:underline"
            >
              {t('common.cancel')}
            </button>
          </div>
        </form>
      </div>
    );
  }

  const usage = k.daily_input_tokens + k.daily_output_tokens;
  const percent = Math.min(100, k.token_limit > 0 ? (usage / k.token_limit) * 100 : 0);
  const color =
    percent > 90
      ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.4)]'
      : percent > 70
        ? 'bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.4)]'
        : percent > 40
          ? 'bg-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.4)]'
          : 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.4)]';

  return (
    <div className="flex items-center justify-between p-6 bg-background border border-border rounded-2xl hover:border-primary/30 transition-all group/key">
      <div className="flex items-center gap-6 flex-1 min-w-0">
        <Shield className="w-5 h-5 opacity-20 group-hover/key:text-primary group-hover/key:opacity-100 transition-all" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between mb-2">
            <p className="font-bold text-sm uppercase tracking-tight truncate">
              {k.name} <span className="text-[9px] font-black text-primary ml-3 opacity-50">{k.model}</span>
            </p>
            <div className="flex items-center gap-4 flex-shrink-0 ml-4">
              <span className="text-[9px] font-mono opacity-40 uppercase">ID: ••••{k.apiKey.slice(-4)}</span>
              {k.reset_at && (
                <span className="text-[8px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-black uppercase">
                  Reset: {new Date(k.reset_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-end text-[9px] font-black uppercase tracking-widest">
              <div className="flex flex-col gap-1">
                <div className="flex gap-2">
                  <span className="opacity-40">Uso do Dia:</span>
                  <span className="text-emerald-400">{(k.daily_input_tokens + k.daily_output_tokens).toLocaleString()}</span>
                </div>
              </div>

              {k.token_limit > 0 && (
                <div className="flex flex-col items-end gap-1">
                  <div className="flex gap-2">
                    <span className="opacity-40 text-[8px]">Cota Diária:</span>
                    <span className={usage > k.token_limit ? 'text-red-500' : 'text-primary'}>
                      {k.token_limit.toLocaleString()}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden p-[1px]">
              <div
                className={`h-full transition-all duration-1000 rounded-full ${color}`}
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-4 opacity-0 group-hover/key:opacity-100 transition-all ml-6">
        <button onClick={() => setIsEditing(true)} className="p-2 text-muted hover:text-foreground">
          <Edit2 className="w-4 h-4" />
        </button>
        <button onClick={onDelete} className="p-2 text-red-500/50 hover:text-red-500">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
