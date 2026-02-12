// ============================================
// Global State Management using Zustand
// ============================================

import { create } from 'zustand';
import type { User, Bike, Sale, Expense, StockLimit } from '@/types';
import { mockUsers, mockBikes, mockSales, mockExpenses, mockBranches } from '@/mock/data';
import type { Branch } from '@/types';

interface AppState {
  // Auth
  currentUser: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => boolean;
  logout: () => void;

  // Branch
  selectedBranch: string;
  branches: Branch[];
  setSelectedBranch: (branchId: string) => void;

  // Users
  users: User[];
  addUser: (user: User) => void;
  deleteUser: (userId: string) => void;

  // Bikes
  bikes: Bike[];
  addBike: (bike: Bike) => void;
  updateBike: (bike: Bike) => void;
  deleteBike: (bikeId: string) => void;

  // Sales
  sales: Sale[];
  addSale: (sale: Sale) => void;

  // Expenses
  expenses: Expense[];
  addExpense: (expense: Expense) => void;
  deleteExpense: (expenseId: string) => void;

  // Stock Limit
  stockLimit: StockLimit;
  setStockLimit: (total: number) => void;
}

export const useStore = create<AppState>((set, get) => ({
  // ---------- Auth State ----------
  currentUser: null,
  isAuthenticated: false,

  login: (email: string, password: string): boolean => {
    const user = get().users.find(
      (u) => u.email === email && u.password === password
    );
    if (user) {
      set({ currentUser: user, isAuthenticated: true, selectedBranch: 'all' });
      return true;
    }
    return false;
  },

  logout: () => {
    set({ currentUser: null, isAuthenticated: false });
  },

  // ---------- Branch State ----------
  selectedBranch: 'all',
  branches: mockBranches,
  setSelectedBranch: (branchId: string) => {
    set({ selectedBranch: branchId });
  },

  // ---------- Users State ----------
  users: mockUsers,
  addUser: (user: User) => {
    set((state) => ({ users: [...state.users, user] }));
  },
  deleteUser: (userId: string) => {
    set((state) => ({ users: state.users.filter((u) => u.id !== userId) }));
  },

  // ---------- Bikes State ----------
  bikes: mockBikes,
  addBike: (bike: Bike) => {
    set((state) => ({ bikes: [...state.bikes, bike] }));
  },
  updateBike: (bike: Bike) => {
    set((state) => ({
      bikes: state.bikes.map((b) => (b.id === bike.id ? bike : b)),
    }));
  },
  deleteBike: (bikeId: string) => {
    set((state) => ({ bikes: state.bikes.filter((b) => b.id !== bikeId) }));
  },

  // ---------- Sales State ----------
  sales: mockSales,
  addSale: (sale: Sale) => {
    set((state) => ({
      sales: [...state.sales, sale],
      // Also mark the bike as sold
      bikes: state.bikes.map((b) =>
        b.id === sale.bikeId
          ? { ...b, status: 'sold' as const, soldAt: sale.date, sellingPrice: sale.sellingPrice }
          : b
      ),
    }));
  },

  // ---------- Expenses State ----------
  expenses: mockExpenses,
  addExpense: (expense: Expense) => {
    set((state) => ({ expenses: [...state.expenses, expense] }));
  },
  deleteExpense: (expenseId: string) => {
    set((state) => ({
      expenses: state.expenses.filter((e) => e.id !== expenseId),
    }));
  },

  // ---------- Stock Limit ----------
  stockLimit: { totalImported: 15, lastUpdated: new Date().toISOString().split('T')[0] },
  setStockLimit: (total: number) => {
    set({ stockLimit: { totalImported: total, lastUpdated: new Date().toISOString().split('T')[0] } });
  },
}));
