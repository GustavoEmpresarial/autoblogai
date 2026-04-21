import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface KeyFormProps {
  providerId: number;
  onAdd: (keyData: any) => Promise<void>;
  isSaving: boolean;
}

export default function KeyForm({ providerId, onAdd, isSaving }: KeyFormProps) {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    name: '',
    apiKey: '',
    model: '',
    token_limit: 0
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onAdd(formData);
    setFormData({ name: '', apiKey: '', model: '', token_limit: 0 });
  };

  return (
    <form onSubmit={handleSubmit} className="lg:col-span-5 space-y-6 p-8 bg-background border border-border rounded-3xl">
      <h4 className="text-[10px] font-black uppercase tracking-[0.3em] mb-6">{t('admin.providers.add_key')}</h4>
      <div className="space-y-6">
        <div className="space-y-2">
          <label className="text-[8px] font-black uppercase tracking-widest opacity-30">{t('admin.providers.node_identifier')}</label>
          <input
            type="text"
            required
            placeholder="e.g. Backup Key"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full p-3 bg-secondary rounded-xl text-xs border border-border"
          />
        </div>
        <div className="space-y-2">
          <label className="text-[8px] font-black uppercase tracking-widest opacity-30">{t('admin.providers.deployment_model')}</label>
          <input
            type="text"
            required
            placeholder="e.g. gpt-4o"
            value={formData.model}
            onChange={(e) => setFormData({ ...formData, model: e.target.value })}
            className="w-full p-3 bg-secondary rounded-xl text-xs font-mono border border-border"
          />
        </div>
        <div className="space-y-2">
          <label className="text-[8px] font-black uppercase tracking-widest opacity-30">{t('admin.providers.secret_key')}</label>
          <input
            type="password"
            required
            placeholder="sk-..."
            value={formData.apiKey}
            onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
            className="w-full p-3 bg-secondary rounded-xl text-xs font-mono border border-border"
          />
        </div>
        <div className="space-y-2">
          <label className="text-[8px] font-black uppercase tracking-widest opacity-30">Limite de Tokens (Manual)</label>
          <input
            type="number"
            placeholder="0 = Ilimitado"
            value={formData.token_limit}
            onChange={(e) => setFormData({ ...formData, token_limit: parseInt(e.target.value) || 0 })}
            className="w-full p-3 bg-secondary rounded-xl text-xs font-mono border border-border"
          />
        </div>
        <button type="submit" disabled={isSaving} className="btn btn-primary w-full py-4 text-xs font-black uppercase tracking-widest">
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : t('admin.providers.link_key')}
        </button>
      </div>
    </form>
  );
}
