// ============================================
// Type Definitions for Motorbike Showroom App
// ============================================

export type UserRole = 'admin' | 'manager' | 'staff';
export type BikeStatus = 'in_stock' | 'sold' | 'transferred';
export type PaymentType = 'cash' | 'finance' | 'installment';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  branch: string;
  avatar?: string;
  createdAt: string;
}

export interface Bike {
  id: string;
  model: string;
  engineNumber: string;
  chassisNumber: string;
  color: string;
  costPrice: number;
  sellingPrice: number;
  status: BikeStatus;
  branch: string;
  imageUrl?: string;
  stockLimit: number;
  addedAt: string;
  soldAt?: string;
}

export interface Sale {
  id: string;
  bikeId: string;
  bikeModel: string;
  customerName: string;
  customerPhone: string;
  paymentType: PaymentType;
  sellingPrice: number;
  costPrice: number;
  profit: number;
  branch: string;
  soldBy: string;
  date: string;
}

export interface Expense {
  id: string;
  category: string;
  amount: number;
  description: string;
  date: string;
  branch: string;
  addedBy: string;
}

export interface Branch {
  id: string;
  name: string;
  address: string;
}

export interface MonthlyReport {
  month: string;
  totalSales: number;
  totalExpenses: number;
  netProfit: number;
  bikesSold: number;
  stockValue: number;
}
