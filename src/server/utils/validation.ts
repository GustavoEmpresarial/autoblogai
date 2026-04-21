export function validateUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return ['http:', 'https:'].includes(parsed.protocol);
  } catch (err) {
    return false;
  }
}

export function validateProvider(data: any): string | null {
  if (!data.name || data.name.trim().length < 3) {
    return 'Nome do provedor deve ter pelo menos 3 caracteres';
  }
  if (!data.baseUrl || !validateUrl(data.baseUrl)) {
    return 'URL Base inválida. Certifique-se de incluir http:// ou https://';
  }
  if (data.apiKey && data.apiKey.trim().length < 5) {
    return 'API Key parece ser inválida ou muito curta';
  }
  if (data.model && data.model.trim().length < 2) {
    return 'Nome do modelo é obrigatório';
  }
  return null;
}

export function validateKey(data: any): string | null {
  if (!data.name || data.name.trim().length < 2) {
    return 'Nome da chave deve ter pelo menos 2 caracteres';
  }
  if (!data.apiKey || data.apiKey.trim().length < 5) {
    return 'API Key inválida';
  }
  if (!data.model || data.model.trim().length < 2) {
    return 'O modelo associado à chave é obrigatório';
  }
  return null;
}
