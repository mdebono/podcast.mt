import sanitizeHtml from 'sanitize-html';

// Block-level tags are kept by the sanitizer only so they can be turned into
// spaces (otherwise "<p>a</p><p>b</p>" would become "ab"); everything else,
// including all attributes, scripts and styles, is removed.
const BREAK_TAGS = ['p', 'br', 'div', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'];

const MAX_PASSES = 5;

/**
 * Plain text from feed HTML.
 *
 * Feeds often send escaped markup (&lt;p&gt;..., sometimes escaped twice) and
 * our XML parser leaves entities untouched. Each sanitizer pass decodes one
 * level of entities and strips the markup it finds, so repeat until the text
 * stops changing. The result is plain text and must be escaped on output
 * (Astro's {expressions} already do that).
 */
export function stripHtml(str) {
  let text = String(str ?? '');
  for (let pass = 0; pass < MAX_PASSES; pass++) {
    const next = sanitizeHtml(text, { allowedTags: BREAK_TAGS, allowedAttributes: {} })
      .replace(/<\/?(?:p|br|div|li|h[1-6])\s*\/?>/g, ' ')
      // sanitize-html escapes text as HTML; turn that back into plain characters
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&amp;/g, '&');
    if (next === text) break;
    text = next;
  }
  return text.replace(/\s+/g, ' ').trim();
}
