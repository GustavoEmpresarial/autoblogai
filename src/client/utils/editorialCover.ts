function hashString(value: string): number {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }
  return hash;
}

function normalizeCategory(category?: string): string {
  if (!category || category.toLowerCase() === 'uncategorized') {
    return 'Geral';
  }
  return category;
}

function wrapTitle(title: string, wordsPerLine = 3): string[] {
  const words = title.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];

  for (let index = 0; index < words.length; index += wordsPerLine) {
    lines.push(words.slice(index, index + wordsPerLine).join(' '));
  }

  return lines.slice(0, 4);
}

export function buildEditorialCover(title: string, category?: string): string {
  const safeTitle = title || 'AutoBlog AI';
  const safeCategory = normalizeCategory(category);
  const seed = hashString(`${safeCategory}:${safeTitle}`);
  const hue = seed % 360;
  const accent = `hsl(${hue}, 84%, 56%)`;
  const accentSoft = `hsla(${hue}, 84%, 56%, 0.2)`;
  const accentGlow = `hsla(${hue}, 84%, 56%, 0.42)`;
  const lines = wrapTitle(safeTitle);

  const titleSvg = lines
    .map(
      (line, index) =>
        `<text x="72" y="${170 + index * 86}" fill="#f5f1ea" font-family="Archivo, Arial, sans-serif" font-size="70" font-weight="800">${escapeXml(
          line
        )}</text>`
    )
    .join('');

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900" fill="none">
      <defs>
        <linearGradient id="bg" x1="80" y1="40" x2="1480" y2="860" gradientUnits="userSpaceOnUse">
          <stop stop-color="#1a1d24"/>
          <stop offset="1" stop-color="#0d1016"/>
        </linearGradient>
        <radialGradient id="glow" cx="0" cy="0" r="1" gradientTransform="translate(1360 120) rotate(136.169) scale(600 590)" gradientUnits="userSpaceOnUse">
          <stop stop-color="${accentGlow}"/>
          <stop offset="1" stop-color="rgba(0,0,0,0)"/>
        </radialGradient>
      </defs>
      <rect width="1600" height="900" rx="44" fill="url(#bg)"/>
      <rect x="42" y="42" width="1516" height="816" rx="34" stroke="rgba(255,255,255,0.1)"/>
      <circle cx="1360" cy="120" r="420" fill="url(#glow)"/>
      <circle cx="1310" cy="760" r="260" fill="${accentSoft}"/>
      <rect x="72" y="72" width="240" height="58" rx="29" fill="${accentSoft}" stroke="${accentGlow}"/>
      <text x="110" y="110" fill="${accent}" font-family="IBM Plex Mono, monospace" font-size="28" font-weight="700" letter-spacing="4">${escapeXml(
        safeCategory.toUpperCase()
      )}</text>
      <text x="72" y="794" fill="rgba(255,255,255,0.58)" font-family="IBM Plex Mono, monospace" font-size="24" letter-spacing="4">AUTOBLOG AI</text>
      <text x="72" y="834" fill="rgba(255,255,255,0.38)" font-family="IBM Plex Mono, monospace" font-size="22" letter-spacing="3">CAPA EDITORIAL ORIGINAL E SEM DIREITOS DE TERCEIROS</text>
      <path d="M1120 190H1450V610H1120" stroke="rgba(255,255,255,0.12)" />
      <rect x="1150" y="642" width="250" height="2" fill="${accentGlow}"/>
      <text x="1150" y="700" fill="rgba(255,255,255,0.5)" font-family="IBM Plex Mono, monospace" font-size="24" letter-spacing="4">MANCHETE</text>
      <text x="1150" y="748" fill="#f5f1ea" font-family="Archivo, Arial, sans-serif" font-size="56" font-weight="800">${escapeXml(
        safeCategory
      )}</text>
      ${titleSvg}
    </svg>
  `.trim();

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
