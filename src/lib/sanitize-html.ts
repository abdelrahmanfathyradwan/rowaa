const BLOCKED_CONTAINER_TAGS = [
  'script',
  'style',
  'iframe',
  'object',
  'embed',
  'svg',
  'math',
  'noscript',
  'template',
  'form',
];

const ALLOWED_TAGS = new Set([
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'u',
  'ul',
  'ol',
  'li',
  'h1',
  'h2',
  'h3',
  'h4',
  'blockquote',
  'hr',
  'div',
  'span',
  'mark',
  'a',
]);

const VOID_TAGS = new Set(['br', 'hr']);

function isSafeUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim().replace(/[\u0000-\u0020]+/g, '');
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  if (trimmed.startsWith('#')) return true;

  try {
    const parsed = new URL(trimmed);
    return (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'mailto:'
    );
  } catch {
    return false;
  }
}

function escapeAttribute(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function extractSafeHref(rawAttrs: string): string | null {
  const hrefMatch = rawAttrs.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const candidate = hrefMatch?.[1] ?? hrefMatch?.[2] ?? hrefMatch?.[3] ?? '';
  if (!candidate || !isSafeUrl(candidate)) return null;
  return candidate.trim();
}

/**
 * Strictly sanitizes untrusted product HTML using an allowlist of safe tags
 * and URL protocols, stripping comments, scripts, styles, event handlers, and
 * arbitrary attributes.
 */
export function sanitizeProductHtml(dirtyHtml: string | null | undefined): string {
  if (!dirtyHtml) return '';

  let cleaned = dirtyHtml
    // Remove HTML comments
    .replace(/<!--[\s\S]*?-->/g, '');

  // Remove dangerous container tags and their entire inner content
  for (const tag of BLOCKED_CONTAINER_TAGS) {
    const pairRegex = new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}>`, 'gi');
    const selfRegex = new RegExp(`<${tag}\\b[^>]*\\/?>`, 'gi');
    cleaned = cleaned.replace(pairRegex, '').replace(selfRegex, '');
  }

  // Filter remaining tags against the strict allowlist
  cleaned = cleaned.replace(/<\/?([a-zA-Z0-9-]+)([^>]*)>/g, (full, rawName: string, rawAttrs: string) => {
    const tag = rawName.toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) {
      return '';
    }

    const isClosing = full.startsWith('</');
    if (isClosing) {
      return VOID_TAGS.has(tag) ? '' : `</${tag}>`;
    }

    if (VOID_TAGS.has(tag)) {
      return `<${tag} />`;
    }

    if (tag === 'a') {
      const safeHref = extractSafeHref(rawAttrs);
      if (!safeHref) return '<a>';
      const isExternal = /^https?:/i.test(safeHref);
      const extra = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
      return `<a href="${escapeAttribute(safeHref)}"${extra}>`;
    }

    return `<${tag}>`;
  });

  // Remove empty spacer divs/spans left over after stripping attributes
  cleaned = cleaned
    .replace(/<(div|span|p)>\s*(?:&nbsp;|\u00a0|\s)*<\/\1>/gi, '')
    .trim();

  return cleaned;
}
