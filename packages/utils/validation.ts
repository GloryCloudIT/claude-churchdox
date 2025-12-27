import type { InvestigationFormat } from '@churchdox/database';

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate investigation format
 */
export function isValidFormat(format: string): format is InvestigationFormat {
  return ['document', 'timeline', 'pattern', 'teaching'].includes(format);
}

/**
 * Validate question length
 */
export function isValidQuestion(question: string): boolean {
  const trimmed = question.trim();
  return trimmed.length >= 10 && trimmed.length <= 500;
}

/**
 * Validate display name
 */
export function isValidDisplayName(name: string): boolean {
  const trimmed = name.trim();
  return trimmed.length >= 2 && trimmed.length <= 50;
}

/**
 * Validate tag
 */
export function isValidTag(tag: string): boolean {
  const trimmed = tag.trim();
  return trimmed.length >= 2 && trimmed.length <= 30;
}

/**
 * Sanitize HTML to prevent XSS
 */
export function sanitizeHtml(html: string): string {
  // Basic sanitization - in production, use DOMPurify
  return html
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Validate URL format
 */
export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}
