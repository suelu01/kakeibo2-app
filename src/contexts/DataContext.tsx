import React, { createContext, useContext } from 'react';
import { useTransactions, useBudgets, useSchedules, useCategories, useMemos } from '../hooks/useData';
import { Transaction, Budget, Schedule, Memo } from '../types';

interface DataContextType {
  transactions: Transaction[];
  loadingTransactions: boolean;
  addTransaction: (data: Omit<Transaction, 'id' | 'userId'>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;

  budgets: Budget[];
  setBudget: (data: Omit<Budget, 'id' | 'userId'>) => Promise<void>;

  schedules: Schedule[];
  addSchedule: (data: Omit<Schedule, 'id' | 'userId'>) => Promise<void>;
  updateSchedule: (id: string, updates: Partial<Schedule>) => Promise<void>;
  deleteSchedule: (id: string) => Promise<void>;

  categories: string[];
  saveCategories: (categories: string[]) => Promise<void>;

  memos: Memo[];
  loadingMemos: boolean;
  addMemo: (data: Omit<Memo, 'id' | 'userId'>) => Promise<void>;
  updateMemo: (id: string, updates: Partial<Omit<Memo, 'id' | 'userId'>>) => Promise<void>;
  deleteMemo: (id: string) => Promise<void>;
}

const DataContext = createContext<DataContextType | null>(null);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const transactionsData = useTransactions();
  const budgetsData = useBudgets();
  const schedulesData = useSchedules();
  const categoriesData = useCategories();
  const memosData = useMemos();

  return (
    <DataContext.Provider value={{
      transactions: transactionsData.transactions,
      loadingTransactions: transactionsData.loading,
      addTransaction: transactionsData.addTransaction,
      deleteTransaction: transactionsData.deleteTransaction,
      
      budgets: budgetsData.budgets,
      setBudget: budgetsData.setBudget,
      
      schedules: schedulesData.schedules,
      addSchedule: schedulesData.addSchedule,
      updateSchedule: schedulesData.updateSchedule,
      deleteSchedule: schedulesData.deleteSchedule,
      
      categories: categoriesData.categories,
      saveCategories: categoriesData.saveCategories,

      memos: memosData.memos,
      loadingMemos: memosData.loading,
      addMemo: memosData.addMemo,
      updateMemo: memosData.updateMemo,
      deleteMemo: memosData.deleteMemo,
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useAppContext must be used within a DataProvider');
  }
  return context;
};
