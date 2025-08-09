/**
 * Decode HTML entities in text
 * Handles common HTML entities like &amp;, &lt;, &gt;, &quot;, &#39;, &#x27;, etc.
 */
export function decodeHtmlEntities(text: string | undefined | null): string {
  if (!text) return '';
  
  // Create a temporary element to decode HTML entities
  if (typeof document !== 'undefined') {
    const textarea = document.createElement('textarea');
    textarea.innerHTML = text;
    return textarea.value;
  }
  
  // Fallback for server-side rendering
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&#x2F;/g, '/')
    .replace(/&#x60;/g, '`')
    .replace(/&#x3D;/g, '=')
    .replace(/&nbsp;/g, ' ')
    .replace(/&mdash;/g, '\u2014')  // em dash
    .replace(/&ndash;/g, '\u2013')  // en dash
    .replace(/&rsquo;/g, '\u2019')  // right single quote
    .replace(/&lsquo;/g, '\u2018')  // left single quote
    .replace(/&rdquo;/g, '\u201D')  // right double quote
    .replace(/&ldquo;/g, '\u201C')  // left double quote
    .replace(/&hellip;/g, '\u2026') // ellipsis
    .replace(/&copy;/g, '\u00A9')   // copyright
    .replace(/&reg;/g, '\u00AE')    // registered
    .replace(/&trade;/g, '\u2122'); // trademark
}

/**
 * Truncate text and decode HTML entities
 */
export function truncateAndDecode(
  text: string | undefined | null, 
  maxLength: number,
  suffix: string = '...'
): string {
  const decoded = decodeHtmlEntities(text);
  if (decoded.length <= maxLength) return decoded;
  
  // Find the last complete word within maxLength
  const truncated = decoded.substring(0, maxLength);
  const lastSpaceIndex = truncated.lastIndexOf(' ');
  
  if (lastSpaceIndex > 0) {
    return truncated.substring(0, lastSpaceIndex) + suffix;
  }
  
  return truncated + suffix;
}