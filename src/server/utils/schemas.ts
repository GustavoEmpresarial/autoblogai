import { z } from 'zod';

export const loginSchema = z.object({
  password: z.string().min(1, 'Senha é obrigatória'),
});

export const providerSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  baseUrl: z.string().url('URL Base inválida'),
  type: z.string().optional(),
  system_prompt: z.string().optional(),
  apiKey: z.string().optional(), // For initial creation
  model: z.string().optional(),
});

export const keySchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  apiKey: z.string().min(5, 'API Key muito curta'),
  model: z.string().min(2, 'Modelo é obrigatório'),
  token_limit: z.number().int().nonnegative().optional(),
});

export const feedSchema = z.object({
  name: z.string().min(2),
  url: z.string().url(),
  type: z.enum(['rss', 'scrape']).default('rss'),
  selector: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
});

export const adSchema = z.object({
  name: z.string().min(2),
  html_content: z.string().min(10),
  position: z.enum(['top', 'sidebar', 'between_posts']).default('sidebar'),
  isActive: z.boolean().optional(),
});

export const generationSchema = z.object({
  prompt: z.string().min(3),
  style: z.string().optional(),
  length: z.string().optional(),
  tone: z.string().optional(),
  categories: z.array(z.string()).optional(),
  tags: z.array(z.string()).optional(),
  keywords: z.array(z.string()).optional(),
  keyId: z.number().optional(),
});

export const agentSchema = z.object({
  name: z.string().min(2),
  role: z.string().min(2),
  system_prompt: z.string().min(10),
  model_id: z.number().optional(),
});
