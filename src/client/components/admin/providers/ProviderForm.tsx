import { useState } from 'react';
import { Plus, Zap, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ProviderTypePreset } from '../../../types/providers';

interface ProviderFormProps {
  presets: ProviderTypePreset[];
  onAdd: (providerData: any) => Promise<void>;
  onTest: (providerData: any) => Promise<void>;
  isSaving: boolean;
  isTesting: boolean;
}

export default function ProviderForm({ presets, onAdd, onTest, isSaving, isTesting }: ProviderFormProps) {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    name: '',
    baseUrl: 'https://openrouter.ai/api/v1',
    type: 'openrouter',
    apiKey: '',
    model: 'google/gemini-2.0-flash-001',
    system_prompt: ''
  });

  const handleTypeChange = (type: string) => {
    const preset = presets.find(p => p.id === type);
    setFormData({
      ...formData,
      type,
      baseUrl: preset?.url || '',
      model: preset?.defaultModel || ''
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd(formData);
  };

  return (
    <div className="premium-card p-6 mb-8 animate-reveal relative overflow-hidden group">
      <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
      <h2 className="text-[10px] font-black uppercase tracking-[0.3em] mb-6 flex items-center gap-3">
        <Plus className="w-4 h-4 text-primary" /> {t('admin.providers.node_config')}
      </h2>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="text-[9px] font-black uppercase tracking-widest opacity-40">{t('admin.providers.engine_type')}</label>
            <select
              value={formData.type}
              onChange={(e) => handleTypeChange(e.target.value)}
              className="w-full p-3 rounded-lg border border-border bg-secondary text-sm"
            >
              {presets.map((tp) => (
                <option key={tp.id} value={tp.id}>
                  {tp.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-[9px] font-black uppercase tracking-widest opacity-40">{t('admin.providers.friendly_name')}</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Primary OpenRouter"
              className="w-full p-3 rounded-lg border border-border bg-secondary text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[9px] font-black uppercase tracking-widest opacity-40">{t('admin.providers.base_url')}</label>
            <input
              type="text"
              required
              value={formData.baseUrl}
              onChange={(e) => setFormData({ ...formData, baseUrl: e.target.value })}
              className="w-full p-3 rounded-lg border border-border bg-secondary text-xs font-mono"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[9px] font-black uppercase tracking-widest opacity-40">{t('admin.providers.core_instructions')}</label>
          <textarea
            rows={3}
            value={formData.system_prompt}
            onChange={(e) => setFormData({ ...formData, system_prompt: e.target.value })}
            placeholder={t('admin.providers.define_rules')}
            className="w-full p-4 rounded-xl border border-border bg-secondary font-mono text-xs leading-relaxed"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-5 bg-primary/5 rounded-xl border border-primary/10">
          <div className="space-y-1.5">
            <label className="text-[9px] font-black uppercase tracking-widest text-primary">{t('admin.providers.target_model')}</label>
            <input
              type="text"
              required
              value={formData.model}
              onChange={(e) => setFormData({ ...formData, model: e.target.value })}
              placeholder="e.g. google/gemini-2.0-flash-001"
              className="w-full p-3 rounded-lg border border-primary/20 bg-background font-mono text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[9px] font-black uppercase tracking-widest text-primary">{t('admin.providers.master_key')}</label>
            <input
              type="password"
              required
              value={formData.apiKey}
              onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
              placeholder="sk-..."
              className="w-full p-3 rounded-lg border border-primary/20 bg-background font-mono text-xs"
            />
          </div>
        </div>

        <div className="flex gap-4">
          <button
            type="button"
            onClick={() => onTest(formData)}
            disabled={isTesting || !formData.apiKey}
            className="flex-1 btn btn-secondary py-4 text-xs font-black uppercase tracking-widest"
          >
            {isTesting ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : t('admin.providers.test_connection')}
          </button>
          <button type="submit" disabled={isSaving} className="flex-[2] btn btn-primary py-4 text-xs font-black uppercase tracking-widest">
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : t('admin.providers.activate')}
          </button>
        </div>
      </form>
    </div>
  );
}
