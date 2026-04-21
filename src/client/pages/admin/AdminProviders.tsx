import { useState, useEffect } from 'react';
import { Zap, CheckCircle, Loader2, AlertCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import AdminPageWrapper from '../../components/AdminPageWrapper';
import { Provider, ProviderKey, ProviderTypePreset } from '../../types/providers';
import ProviderCard from '../../components/admin/providers/ProviderCard';
import ProviderForm from '../../components/admin/providers/ProviderForm';

const PROVIDER_TYPES: ProviderTypePreset[] = [
  { id: 'openrouter', name: 'OpenRouter', url: 'https://openrouter.ai/api/v1', defaultModel: 'google/gemini-2.0-flash-001' },
  { id: 'ollama', name: 'Ollama (Local)', url: 'http://localhost:11434', defaultModel: 'llama3' },
  { id: 'openai', name: 'OpenAI', url: 'https://api.openai.com/v1', defaultModel: 'gpt-4o' },
  { id: 'custom', name: 'Custom / Outro', url: '', defaultModel: '' },
];

export default function AdminProviders() {
  const { t } = useTranslation();
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddingProvider, setIsAddingProvider] = useState(false);
  const [expandedProvider, setExpandedProvider] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const fetchProviders = async () => {
    try {
      const res = await fetch('/api/admin/providers');
      if (res.ok) {
        const data = await res.json();
        setProviders(data);
      }
    } catch (err) {
      console.error('Fetch failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProviders();
  }, []);

  const showStatus = (text: string, type: 'success' | 'error') => {
    setStatusMsg({ text, type });
    setTimeout(() => setStatusMsg(null), 4000);
  };

  const handleTestConnection = async (providerData: any) => {
    setTesting(true);
    try {
      const res = await fetch('/api/admin/providers/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(providerData),
      });
      const data = await res.json();
      showStatus(data.message || data.error, res.ok ? 'success' : 'error');
    } catch (err) {
      showStatus(t('admin.providers.server_failed'), 'error');
    } finally {
      setTesting(false);
    }
  };

  const handleAddProvider = async (providerData: any) => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/providers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(providerData),
      });
      const data = await res.json();
      if (res.ok) {
        setIsAddingProvider(false);
        setExpandedProvider(data.id);
        showStatus(t('admin.providers.success'), 'success');
        fetchProviders();
      } else {
        showStatus(data.error || t('admin.providers.error'), 'error');
      }
    } catch (err) {
      showStatus(t('admin.providers.server_failed'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateProvider = async (provider: Provider) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/providers/${provider.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(provider),
      });
      if (res.ok) {
        showStatus(t('admin.providers.provider_updated'), 'success');
        fetchProviders();
      }
    } catch (err) {
      showStatus(t('admin.providers.update_failed'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProvider = async (id: number) => {
    if (!confirm(t('admin.providers.confirm_delete_provider'))) return;
    try {
      const res = await fetch(`/api/admin/providers/${id}`, { method: 'DELETE' });
      if (res.ok) fetchProviders();
    } catch (err) {}
  };

  const handleAddKey = async (providerId: number, keyData: any) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/providers/${providerId}/keys`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(keyData),
      });
      if (res.ok) {
        showStatus(t('admin.providers.key_linked'), 'success');
        fetchProviders();
      }
    } catch (err) {
      showStatus(t('admin.providers.key_error'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateKey = async (key: ProviderKey) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/keys/${key.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(key),
      });
      if (res.ok) {
        showStatus(t('admin.providers.key_updated'), 'success');
        fetchProviders();
      }
    } catch (err) {
      showStatus(t('admin.providers.update_failed'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteKey = async (id: number) => {
    if (!confirm(t('admin.providers.confirm_delete_key'))) return;
    try {
      const res = await fetch(`/api/admin/keys/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showStatus(t('admin.providers.key_deleted'), 'success');
        fetchProviders();
      }
    } catch (err) {
      showStatus(t('admin.providers.delete_failed'), 'error');
    }
  };

  if (loading)
    return (
      <div className="py-32 text-center text-muted animate-reveal uppercase tracking-widest text-xs font-black">
        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" /> {t('admin.providers.syncing')}
      </div>
    );

  return (
    <AdminPageWrapper maxWidth="xl">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 mb-12 animate-reveal">
        <div>
          <span className="category-badge mb-3">{t('admin.providers.subtitle')}</span>
          <h1 className="title-md">
            {t('admin.providers.title')} <span className="opacity-20">{t('admin.providers.title_suffix')}</span>
          </h1>
        </div>

        <div className="flex items-center gap-6">
          {statusMsg && (
            <div
              className={`flex items-center gap-3 px-6 py-4 border rounded-2xl animate-reveal ${
                statusMsg.type === 'success' ? 'bg-green-500/5 border-green-500/20 text-green-500' : 'bg-red-500/5 border-red-500/20 text-red-500'
              }`}
            >
              {statusMsg.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
              <span className="text-[10px] font-black uppercase tracking-widest">{statusMsg.text}</span>
            </div>
          )}
          <button onClick={() => setIsAddingProvider(!isAddingProvider)} className="btn btn-primary">
            <Zap className="w-5 h-5" />
            {isAddingProvider ? t('common.cancel') : t('admin.providers.new_provider')}
          </button>
        </div>
      </div>

      {isAddingProvider && (
        <ProviderForm
          presets={PROVIDER_TYPES}
          onAdd={handleAddProvider}
          onTest={handleTestConnection}
          isSaving={saving}
          isTesting={testing}
        />
      )}

      <div className="grid grid-cols-1 gap-8">
        {providers.length === 0 ? (
          <div className="py-40 premium-card border-dashed text-center opacity-20 uppercase tracking-[0.5em] text-xs font-black">
            {t('admin.providers.no_nodes')}
          </div>
        ) : (
          providers.map((p) => (
            <ProviderCard
              key={p.id}
              provider={p}
              isExpanded={expandedProvider === p.id}
              onToggleExpand={() => setExpandedProvider(expandedProvider === p.id ? null : p.id)}
              onUpdate={handleUpdateProvider}
              onDelete={handleDeleteProvider}
              onDeleteKey={handleDeleteKey}
              onUpdateKey={handleUpdateKey}
              onAddKey={handleAddKey}
              isSaving={saving}
            />
          ))
        )}
      </div>
    </AdminPageWrapper>
  );
}
