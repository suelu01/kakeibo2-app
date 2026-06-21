import { useState, useEffect } from 'react';
import { collection, query, onSnapshot, orderBy, doc, setDoc, deleteDoc, updateDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { Transaction, Budget, Schedule, Memo, DEFAULT_CATEGORIES } from '../types';
import { useAuth } from '../components/AuthProvider';

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      setTransactions([]);
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'users', user.uid, 'transactions'),
      orderBy('date', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Transaction[];
      setTransactions(data);
      setLoading(false);
    }, (error) => {
      setLoading(false);
      handleFirestoreError(error, OperationType.LIST, 'transactions');
    });

    return () => unsubscribe();
  }, [user]);

  const addTransaction = async (data: Omit<Transaction, 'id' | 'userId'>) => {
    if (!user) return;
    const docRef = doc(collection(db, 'users', user.uid, 'transactions'));
    const newTx = { ...data, id: docRef.id, userId: user.uid };
    setTransactions(prev => [newTx, ...prev]); // optimistic update
    
    try {
      await setDoc(docRef, { ...data, userId: user.uid });
    } catch (error) {
      setTransactions(prev => prev.filter(t => t.id !== docRef.id)); // rollback
      handleFirestoreError(error, OperationType.CREATE, 'transactions');
      throw error;
    }
  };

  const deleteTransaction = async (id: string) => {
    if (!user) return;
    const backup = transactions.find(t => t.id === id);
    setTransactions(prev => prev.filter(t => t.id !== id)); // optimistic update

    try {
      await deleteDoc(doc(db, 'users', user.uid, 'transactions', id));
    } catch (error) {
      if (backup) setTransactions(prev => [...prev, backup].sort((a, b) => b.date.localeCompare(a.date))); // rollback
      handleFirestoreError(error, OperationType.DELETE, 'transactions');
      throw error;
    }
  };

  return { transactions, loading, addTransaction, deleteTransaction };
}

export function useBudgets() {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      setBudgets([]);
      return;
    }

    const q = query(
      collection(db, 'users', user.uid, 'budgets'),
      orderBy('month', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Budget[];
      setBudgets(data);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'budgets');
    });

    return () => unsubscribe();
  }, [user]);

  const setBudget = async (data: Omit<Budget, 'id' | 'userId'>) => {
    if (!user) return;
    // Format id as month_category
    const id = `${data.month}_${data.category}`;
    const newBudget = { ...data, id, userId: user.uid };
    
    // Backup for rollback
    const backup = budgets.find(b => b.id === id);

    // Optimistic update
    setBudgets(prev => {
      const exists = prev.some(b => b.id === id);
      if (exists) {
        return prev.map(b => b.id === id ? newBudget : b);
      }
      return [...prev, newBudget];
    });

    const docRef = doc(collection(db, 'users', user.uid, 'budgets'), id);
    try {
      await setDoc(docRef, { ...data, userId: user.uid }, { merge: true });
    } catch (error) {
      // Rollback
      setBudgets(prev => {
        if (backup) {
           return prev.map(b => b.id === id ? backup : b);
        }
        return prev.filter(b => b.id !== id);
      });
      handleFirestoreError(error, OperationType.CREATE, 'budgets');
      throw error;
    }
  };

  return { budgets, setBudget };
}

export function useCategories() {
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      setCategories([]);
      setLoading(false);
      return;
    }

    const docRef = doc(db, 'users', user.uid, 'settings', 'categories');
    const unsubscribe = onSnapshot(docRef, (snapshot) => {
      if (snapshot.exists() && snapshot.data().list) {
        setCategories(snapshot.data().list);
      } else {
        // default empty
        setCategories(DEFAULT_CATEGORIES);
      }
      setLoading(false);
    }, (error) => {
      setLoading(false);
      handleFirestoreError(error, OperationType.GET, 'categories');
    });

    return () => unsubscribe();
  }, [user]);

  const saveCategories = async (newCategories: string[]) => {
    if (!user) return;
    const docRef = doc(db, 'users', user.uid, 'settings', 'categories');
    setCategories(newCategories); // optimistic update
    try {
      await setDoc(docRef, { list: newCategories });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'categories');
      throw error;
    }
  };

  return { categories, loading, saveCategories };
}

export function useSchedules() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'users', user.uid, 'schedules'),
      orderBy('date', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Schedule[];
      setSchedules(data);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'schedules');
    });

    return () => unsubscribe();
  }, [user]);

  const addSchedule = async (data: Omit<Schedule, 'id' | 'userId'>) => {
    if (!user) return;
    const docRef = doc(collection(db, 'users', user.uid, 'schedules'));
    const newSchedule = { ...data, id: docRef.id, userId: user.uid };
    
    setSchedules(prev => [...prev, newSchedule].sort((a, b) => a.date.localeCompare(b.date)));

    try {
      await setDoc(docRef, { ...data, userId: user.uid });
    } catch (error) {
      setSchedules(prev => prev.filter(s => s.id !== docRef.id));
      handleFirestoreError(error, OperationType.CREATE, 'schedules');
      throw error;
    }
  };

  const updateSchedule = async (id: string, updates: Partial<Schedule>) => {
    if (!user) return;
    const backup = schedules.find(s => s.id === id);
    setSchedules(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));

    try {
      await updateDoc(doc(db, 'users', user.uid, 'schedules', id), updates);
    } catch (error) {
      if (backup) setSchedules(prev => prev.map(s => s.id === id ? backup : s));
      handleFirestoreError(error, OperationType.UPDATE, 'schedules');
      throw error;
    }
  };

  const deleteSchedule = async (id: string) => {
    if (!user) return;
    const backup = schedules.find(s => s.id === id);
    setSchedules(prev => prev.filter(s => s.id !== id));

    try {
       await deleteDoc(doc(db, 'users', user.uid, 'schedules', id));
    } catch (error) {
      if (backup) setSchedules(prev => [...prev, backup].sort((a, b) => a.date.localeCompare(b.date)));
      handleFirestoreError(error, OperationType.DELETE, 'schedules');
      throw error;
    }
  };

  return { schedules, addSchedule, updateSchedule, deleteSchedule };
}

export function useMemos() {
  const [memos, setMemos] = useState<Memo[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      setMemos([]);
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'users', user.uid, 'memos'),
      orderBy('updatedAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Memo[];
      setMemos(data);
      setLoading(false);
    }, (error) => {
      setLoading(false);
      handleFirestoreError(error, OperationType.LIST, 'memos');
    });

    return () => unsubscribe();
  }, [user]);

  const addMemo = async (data: Omit<Memo, 'id' | 'userId'>) => {
    if (!user) return;
    const docRef = doc(collection(db, 'users', user.uid, 'memos'));
    const newMemo = { ...data, id: docRef.id, userId: user.uid };
    setMemos(prev => [newMemo, ...prev]);

    try {
      await setDoc(docRef, { ...data, userId: user.uid });
    } catch (error) {
      setMemos(prev => prev.filter(m => m.id !== docRef.id));
      handleFirestoreError(error, OperationType.CREATE, 'memos');
      throw error;
    }
  };

  const updateMemo = async (id: string, updates: Partial<Omit<Memo, 'id' | 'userId'>>) => {
    if (!user) return;
    const backup = memos.find(m => m.id === id);
    setMemos(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m));

    try {
      await updateDoc(doc(db, 'users', user.uid, 'memos', id), updates);
    } catch (error) {
      if (backup) setMemos(prev => prev.map(m => m.id === id ? backup : m));
      handleFirestoreError(error, OperationType.UPDATE, 'memos');
      throw error;
    }
  };

  const deleteMemo = async (id: string) => {
    if (!user) return;
    const backup = memos.find(m => m.id === id);
    setMemos(prev => prev.filter(m => m.id !== id));

    try {
      await deleteDoc(doc(db, 'users', user.uid, 'memos', id));
    } catch (error) {
      if (backup) setMemos(prev => [backup, ...prev.filter(m => m.id !== id)]);
      handleFirestoreError(error, OperationType.DELETE, 'memos');
      throw error;
    }
  };

  return { memos, loading, addMemo, updateMemo, deleteMemo };
}
