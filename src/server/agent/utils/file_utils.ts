import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import slugify from 'slugify';
import { BlogPost, GeneratedContent, GenerationSpec } from '../models';
import { config } from '../config';

export function slugifyPost(text: string): string {
  return slugify(text, { lower: true, strict: true, locale: 'pt' });
}

export function scanBlogPosts(blogDir: string): string[] {
  if (!fs.existsSync(blogDir)) {
    throw new Error(`Blog directory not found: ${blogDir}`);
  }

  const mdFiles: string[] = [];
  
  function scanDir(dir: string) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
      const filePath = path.join(dir, file);
      const stat = fs.statSync(filePath);
      if (stat.isDirectory()) {
        scanDir(filePath);
      } else if (file.endsWith('.md')) {
        mdFiles.push(filePath);
      }
    }
  }

  scanDir(blogDir);
  return mdFiles.sort();
}

export function generateFilename(content: GeneratedContent): string {
  let dateStr: string;
  if (!content.frontmatter?.date) {
    const now = new Date();
    dateStr = now.toISOString().split('T')[0];
  } else {
    const dateObj = content.frontmatter.date;
    if (dateObj instanceof Date) {
      dateStr = dateObj.toISOString().split('T')[0];
    } else {
      dateStr = String(dateObj).split(' ')[0];
    }
  }

  let slug = typeof content.frontmatter?.slug === 'string' ? content.frontmatter.slug : undefined;
  if (!slug) {
    // Pega apenas a primeira linha ou os primeiros 50 caracteres para o slug se o título for gigante
    const titleForSlug = content.title.split('\n')[0].substring(0, 100);
    slug = slugifyPost(titleForSlug);
  }
  
  // Truncate slug rigidamente para evitar ENAMETOOLONG
  if (slug.length > 50) {
    slug = slug.substring(0, 50).replace(/-+$/, '');
  }

  const baseFilename = `${dateStr}-${slug}.md`;
  let filename = baseFilename;
  let counter = 1;

  while (fs.existsSync(path.join(config.blogDir, filename))) {
    filename = `${dateStr}-${slug}-${counter}.md`;
    counter++;
  }

  return filename;
}

export function generateExcerpt(content: string, topic: string, maxLength: number = 160): string {
  const sanitized = sanitizeEditorialContent(content);
  const paragraphs = sanitized.split('\n\n').map(p => p.trim()).filter(p => p);

  for (const paragraph of paragraphs) {
    if (paragraph.startsWith('#') || paragraph.length < 50) continue;

    let cleanPara = paragraph
      .replace(/^>\s*/gm, '')
      .replace(/\*/g, '')
      .replace(/_/g, '')
      .replace(/`/g, '')
      .trim();

    if (cleanPara.length > maxLength) {
      cleanPara = cleanPara.substring(0, maxLength - 3) + '...';
    }

    if (!cleanPara.match(/[.!?]$/)) {
      const lastDot = cleanPara.lastIndexOf('.');
      const lastBang = cleanPara.lastIndexOf('!');
      const lastQuestion = cleanPara.lastIndexOf('?');
      const lastSentenceEnd = Math.max(lastDot, lastBang, lastQuestion);
      
      if (lastSentenceEnd > maxLength * 0.5) {
        cleanPara = cleanPara.substring(0, lastSentenceEnd + 1);
      }
    }
    return cleanPara;
  }

  return `Learn about ${topic.toLowerCase()}. Discover insights, best practices, and practical guidance.`;
}

export function generateFrontmatter(spec: GenerationSpec, content: GeneratedContent, seoMetadata?: Record<string, any>): Record<string, any> {
  const now = new Date();
  const dateStr = now.toISOString().replace('T', ' ').replace('Z', '');

  const slug = slugifyPost(content.title);

  const frontmatter: Record<string, any> = {
    title: content.title,
    date: dateStr,
    categories: spec.categories?.length ? spec.categories : ['Uncategorized'],
    tags: spec.tags || [],
    description: generateExcerpt(content.content, spec.topic),
    slug,
  };

  if (seoMetadata) {
    if (seoMetadata.meta_description) frontmatter.description = seoMetadata.meta_description;
    if (seoMetadata.optimized_title) frontmatter.title = seoMetadata.optimized_title;
  }

  return frontmatter;
}

export function writeBlogPost(filename: string, frontmatter: Record<string, any>, content: string): string {
  const filePath = path.join(config.blogDir, filename);
  const sanitizedContent = sanitizeEditorialContent(content);

  if (!fs.existsSync(config.blogDir)) {
    fs.mkdirSync(config.blogDir, { recursive: true });
  }

  if (fs.existsSync(filePath)) {
    const backupPath = filePath.replace(/\.md$/, '.backup.md');
    fs.copyFileSync(filePath, backupPath);
  }

  try {
    const categoriesFormatted = frontmatter.categories.map((c: string) => `"${c}"`).join(', ');
    const tagsFormatted = frontmatter.tags.map((t: string) => `"${t}"`).join(', ');

    const fileContent = `---
title: "${frontmatter.title}"
date: ${frontmatter.date}
categories: [${categoriesFormatted}]
tags: [${tagsFormatted}]
description: "${frontmatter.description}"
---

${sanitizedContent}`;

    fs.writeFileSync(filePath, fileContent, 'utf-8');
    return filePath;
  } catch (err: any) {
    const backupPath = filePath.replace(/\.md$/, '.backup.md');
    if (fs.existsSync(backupPath)) {
      fs.renameSync(backupPath, filePath);
    }
    throw new Error(`Failed to write blog post: ${err.message}`);
  }
}

export function sanitizeEditorialContent(content: string): string {
  return content
    .replace(/!\[[^\]]*\]\((https?:\/\/[^)\s]+)\)/gi, '')
    .replace(/^\s*<img[^>]*>\s*$/gim, '')
    .replace(/^\s*[*_]{0,2}\s*fonte:\s*.*$/gim, '')
    .replace(/^\s*[*_]{0,2}\s*cr[eé]dito[s]?:\s*.*$/gim, '')
    .replace(/https?:\/\/\S+/gi, '')
    .replace(/^\s*>\s*/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function createIndexManifest(posts: BlogPost[], manifestPath?: string): Record<string, any> {
  const manifest: Record<string, any> = {
    version: "1.0",
    last_updated: new Date().toISOString(),
    total_posts: posts.length,
    posts: {}
  };

  for (const post of posts) {
    let fileModified = null;
    if (fs.existsSync(post.file_path)) {
      fileModified = fs.statSync(post.file_path).mtimeMs / 1000;
    }

    manifest.posts[post.file_path] = {
      title: post.title,
      date: post.date ? post.date.toISOString() : null,
      word_count: post.word_count,
      categories: post.categories,
      tags: post.tags,
      slug: post.slug,
      file_modified: fileModified
    };
  }

  if (manifestPath) {
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf-8');
  }

  return manifest;
}

export function readIndexManifest(manifestPath: string): Record<string, any> {
  if (!fs.existsSync(manifestPath)) return {};
  try {
    const data = fs.readFileSync(manifestPath, 'utf-8');
    return JSON.parse(data);
  } catch {
    return {};
  }
}

export function getNewOrModifiedPosts(existingManifest: Record<string, any>, allPosts: BlogPost[]): BlogPost[] {
  const changedPosts: BlogPost[] = [];

  for (const post of allPosts) {
    const postKey = post.file_path;
    const existingData = existingManifest.posts?.[postKey];

    if (!existingData) {
      changedPosts.push(post);
    } else {
      const currentMtime = fs.statSync(post.file_path).mtimeMs / 1000;
      const existingMtime = existingData.file_modified;
      if (existingMtime == null || currentMtime > existingMtime) {
        changedPosts.push(post);
      }
    }
  }

  return changedPosts;
}

export function safeFilename(filename: string): string {
  let safe = filename.replace(/[^\w\-_.]/g, '_');
  safe = safe.replace(/^[._-]+|[._-]+$/g, '');
  if (!safe) safe = 'unnamed_file';
  if (safe.length > 255) {
    const ext = path.extname(safe);
    const name = path.basename(safe, ext);
    safe = name.substring(0, 255 - ext.length) + ext;
  }
  return safe;
}
