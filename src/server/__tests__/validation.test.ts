import { describe, it, expect } from 'vitest';
import { validateUrl, validateProvider, validateKey } from '../utils/validation';

describe('Validation Utilities', () => {
  describe('validateUrl', () => {
    it('should return true for valid URLs', () => {
      expect(validateUrl('https://google.com')).toBe(true);
      expect(validateUrl('http://localhost:3000')).toBe(true);
    });

    it('should return false for invalid URLs', () => {
      expect(validateUrl('not-a-url')).toBe(false);
      expect(validateUrl('')).toBe(false);
    });
  });

  describe('validateProvider', () => {
    it('should return null for valid provider data', () => {
      const data = {
        name: 'OpenRouter',
        baseUrl: 'https://openrouter.ai/api/v1',
        apiKey: 'sk-1234567890',
        model: 'gpt-4o'
      };
      expect(validateProvider(data)).toBe(null);
    });

    it('should return error for missing name', () => {
      const data = { name: 'Ab', baseUrl: 'https://ok.com' };
      expect(validateProvider(data)).toBe('Nome do provedor deve ter pelo menos 3 caracteres');
    });

    it('should return error for invalid URL', () => {
      const data = { name: 'Test', baseUrl: 'invalid' };
      expect(validateProvider(data)).toBe('URL Base inválida. Certifique-se de incluir http:// ou https://');
    });

    it('should return error for short API key', () => {
      const data = { name: 'Test Provider', baseUrl: 'https://ok.com', apiKey: '1234' };
      expect(validateProvider(data)).toBe('API Key parece ser inválida ou muito curta');
    });
  });

  describe('validateKey', () => {
    it('should return null for valid key data', () => {
      const data = { name: 'Main Key', apiKey: 'sk-12345', model: 'gpt-4' };
      expect(validateKey(data)).toBe(null);
    });

    it('should return error for missing fields', () => {
      expect(validateKey({ name: 'A', apiKey: '12345', model: 'm' })).toBe('Nome da chave deve ter pelo menos 2 caracteres');
      expect(validateKey({ name: 'Ok', apiKey: '1234', model: 'm' })).toBe('API Key inválida');
      expect(validateKey({ name: 'Ok', apiKey: '12345', model: '' })).toBe('O modelo associado à chave é obrigatório');
    });
  });
});
