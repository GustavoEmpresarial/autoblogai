/**
 * Data models for the blog post generation system.
 *
 * Mirrors the original Pydantic models from models.py using
 * plain TypeScript interfaces. Zod v4 schemas are only defined
 * where runtime validation is actually needed.
 */

// ── Core Interfaces ──────────────────────────────────────────

export interface BlogPost {
  file_path: string;
  title: string;
  date: Date;
  categories: string[];
  tags: string[];
  excerpt?: string;
  slug?: string;
  content: string;
  word_count: number;
  metadata: Record<string, unknown>;
}

export interface DocumentChunk {
  content: string;
  metadata: Record<string, unknown>;
  chunk_index: number;
  source_file: string;
  embedding?: number[];
}

export interface Document {
  page_content: string;
  metadata: Record<string, unknown>;
}

export interface GenerationSpec {
  topic: string;
  style: string;
  length: string;
  categories: string[];
  tags: string[];
  keywords: string[];
  tone: string;
  target_audience?: string;
  special_requirements?: string;
  min_words: number;
  max_words: number;
}

export interface ResearchBrief {
  key_themes: string[];
  relevant_facts: string[];
  related_topics: string[];
  gaps_identified: string[];
  recommended_focus: string[];
  context_documents: Document[];
}

export interface ContentOutline {
  title: string;
  headline: string;
  sections: Record<string, unknown>[];
  seo_recommendations: Record<string, unknown>;
  word_count_targets: Record<string, number>;
}

export interface GeneratedContent {
  title: string;
  content: string;
  frontmatter: Record<string, unknown>;
  word_count: number;
  headings: string[];
  seo_metadata: Record<string, unknown>;
}

export interface LLMMessage {
  role: string;
  content: string;
}

export interface LLMResponse {
  content: string;
  usage?: Record<string, number>;
  finish_reason?: string;
}

export interface ValidationResult {
  is_valid: boolean;
  errors: string[];
  warnings: string[];
  suggestions: string[];
}

// ── Factory helpers (provide sensible defaults) ──────────────

export function createGenerationSpec(partial: Partial<GenerationSpec> & { topic: string }): GenerationSpec {
  return {
    style: "technical",
    length: "medium",
    categories: [],
    tags: [],
    keywords: [],
    tone: "informative",
    min_words: 1000,
    max_words: 1500,
    ...partial,
  };
}
