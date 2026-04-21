import path from 'path';

export function getValidatedSlug(slug: string): string | null {
  return /^[a-z0-9][a-z0-9-]*$/i.test(slug) ? slug : null;
}

export function getSingleParam(value: string | string[] | undefined): string | null {
  return typeof value === 'string' ? value : null;
}

export function getPostPath(slug: string, blogDir: string): string {
  const filePath = path.resolve(blogDir, `${slug}.md`);
  const relativePath = path.relative(blogDir, filePath);

  if (relativePath.startsWith('..') || path.isAbsolute(relativePath)) {
    throw new Error('Invalid post path');
  }

  return filePath;
}
