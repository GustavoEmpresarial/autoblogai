export interface ProviderKey {
  id: number;
  name: string;
  apiKey: string;
  model: string;
  isActive: number;
  input_tokens: number;
  output_tokens: number;
  daily_input_tokens: number;
  daily_output_tokens: number;
  token_limit: number;
  reset_at: string | null;
}

export interface Provider {
  id: number;
  name: string;
  baseUrl: string;
  type: string;
  system_prompt?: string;
  keys: ProviderKey[];
}

export interface ProviderTypePreset {
  id: string;
  name: string;
  url: string;
  defaultModel: string;
}
