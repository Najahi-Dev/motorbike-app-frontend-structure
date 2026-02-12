// ============================================
// Utility Helper Functions
// ============================================

/** Format number as currency (PKR) */
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

/** Format date to readable string */
export const formatDate = (dateStr: string): string => {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

/** Generate unique ID */
export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

/** Get current month string (YYYY-MM) */
export const getCurrentMonth = (): string => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
};

/** Check if date falls in a given month (YYYY-MM) */
export const isInMonth = (dateStr: string, month: string): boolean => {
  return dateStr.startsWith(month);
};

/** Truncate text with ellipsis */
export const truncate = (str: string, maxLen: number): string => {
  if (str.length <= maxLen) return str;
  return str.substring(0, maxLen) + '...';
};
