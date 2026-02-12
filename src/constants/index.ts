// ============================================
// Application Constants & Theme Configuration
// ============================================

export const COLORS = {
  primary: '#1e3a5f',
  primaryLight: '#2d5a8e',
  primaryDark: '#0f1f33',
  accent: '#3b82f6',
  accentLight: '#60a5fa',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  white: '#ffffff',
  background: '#f1f5f9',
  card: '#ffffff',
  text: '#1e293b',
  textSecondary: '#64748b',
  border: '#e2e8f0',
} as const;

export const EXPENSE_CATEGORIES = [
  'Rent',
  'Utilities',
  'Salaries',
  'Marketing',
  'Maintenance',
  'Insurance',
  'Transportation',
  'Office Supplies',
  'Miscellaneous',
] as const;

export const BIKE_COLORS = [
  'Red',
  'Blue',
  'Black',
  'White',
  'Silver',
  'Grey',
  'Green',
  'Orange',
  'Yellow',
  'Matte Black',
] as const;

export const PAYMENT_TYPES = [
  { value: 'cash', label: 'Cash' },
  { value: 'finance', label: 'Finance' },
  { value: 'installment', label: 'Installment' },
] as const;

export const BIKE_STATUS_LABELS: Record<string, string> = {
  in_stock: 'In Stock',
  sold: 'Sold',
  transferred: 'Transferred',
};

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
