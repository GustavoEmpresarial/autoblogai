import { describe, it, expect, vi } from 'vitest';
import { slugifyPost } from './file_utils';

describe('file_utils', () => {
  it('should slugify titles correctly', () => {
    expect(slugifyPost('Hello World')).toBe('hello-world');
    expect(slugifyPost('AI is Great!')).toBe('ai-is-great');
  });

  it('should handle special characters', () => {
    expect(slugifyPost('Coração & Alma')).toContain('coracao');
  });
});
