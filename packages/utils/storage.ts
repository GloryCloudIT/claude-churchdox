/**
 * Local storage utilities with type safety and error handling
 */

const STORAGE_KEYS = {
  DRAFT_QUESTION: 'churchdox:draft:question',
  DRAFT_FORMAT: 'churchdox:draft:format',
  DRAFT_ANSWER: 'churchdox:draft:answer',
  LAST_ROUTE: 'churchdox:last_route',
  UNSAVED_CHANGES: 'churchdox:unsaved_changes',
} as const;

export { STORAGE_KEYS };

/**
 * Safe localStorage get
 */
export function getStorageItem<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;

  try {
    const item = window.localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
}

/**
 * Safe localStorage set
 */
export function setStorageItem<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('Failed to save to localStorage:', error);
  }
}

/**
 * Safe localStorage remove
 */
export function removeStorageItem(key: string): void {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.removeItem(key);
  } catch (error) {
    console.error('Failed to remove from localStorage:', error);
  }
}

/**
 * Clear all ChurchDox storage (for logout/deletion)
 */
export function clearAllStorage(): void {
  if (typeof window === 'undefined') return;

  try {
    const keys = Object.values(STORAGE_KEYS);
    keys.forEach(key => window.localStorage.removeItem(key));

    // Also clear session storage
    window.sessionStorage.clear();
  } catch (error) {
    console.error('Failed to clear storage:', error);
  }
}

/**
 * Save draft investigation
 */
export function saveDraft(question: string, format: string, answer?: any): void {
  setStorageItem(STORAGE_KEYS.DRAFT_QUESTION, question);
  setStorageItem(STORAGE_KEYS.DRAFT_FORMAT, format);
  if (answer) {
    setStorageItem(STORAGE_KEYS.DRAFT_ANSWER, answer);
  }
  setStorageItem(STORAGE_KEYS.UNSAVED_CHANGES, true);
}

/**
 * Load draft investigation
 */
export function loadDraft(): {
  question: string;
  format: string;
  answer: any | null;
} {
  return {
    question: getStorageItem(STORAGE_KEYS.DRAFT_QUESTION, ''),
    format: getStorageItem(STORAGE_KEYS.DRAFT_FORMAT, 'document'),
    answer: getStorageItem(STORAGE_KEYS.DRAFT_ANSWER, null),
  };
}

/**
 * Clear draft
 */
export function clearDraft(): void {
  removeStorageItem(STORAGE_KEYS.DRAFT_QUESTION);
  removeStorageItem(STORAGE_KEYS.DRAFT_FORMAT);
  removeStorageItem(STORAGE_KEYS.DRAFT_ANSWER);
  removeStorageItem(STORAGE_KEYS.UNSAVED_CHANGES);
}

/**
 * Check if there are unsaved changes
 */
export function hasUnsavedChanges(): boolean {
  return getStorageItem(STORAGE_KEYS.UNSAVED_CHANGES, false);
}
