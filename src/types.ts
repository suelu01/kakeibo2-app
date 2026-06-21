export interface Transaction {
  id: string;
  amount: number;
  category: string;
  date: string; // YYYY-MM-DD
  type: 'income' | 'expense';
  note?: string;
  userId: string;
}

export interface Budget {
  id: string;
  month: string; // YYYY-MM
  category: string;
  amount: number;
  userId: string;
}

export interface Schedule {
  id: string;
  title: string;
  amount: number;
  date: string; // YYYY-MM-DD
  time?: string; // HH:mm
  isPaid: boolean;
  category?: string;
  userId: string;
}

export interface Memo {
  id: string;
  title: string;
  content: string;
  date: string; // YYYY-MM-DD
  updatedAt: string; // ISO string
  userId: string;
}

export const DEFAULT_CATEGORIES = [
  '食費', '日用品', '住居費', '光熱費', '通信費', 
  '交通費', '交際費', '娯楽', '医療費', '衣服',
  '美容', '特別な出費', 'その他', '給料', '臨時収入'
];
