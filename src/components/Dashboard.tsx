import React, { useState, useEffect, useMemo } from 'react';
import { useAppContext } from '../contexts/DataContext';
import { useToast } from '../contexts/ToastContext';
import { format, subMonths, addMonths } from 'date-fns';
import { Plus, Trash2, ArrowUpRight, ArrowDownRight, Edit2, ChevronLeft, ChevronRight } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import CategoryManager from './CategoryManager';

const COLORS = ['#8A7D6D', '#BDB3A1', '#4A5D23', '#A8B781', '#E5E0D8', '#C4A484', '#8B5A2B', '#CD853F', '#D2B48C'];

export default function Dashboard() {
  const { transactions, budgets, addTransaction, deleteTransaction, categories } = useAppContext();
  const { showToast } = useToast();
  const [currentDate, setCurrentDate] = useState(new Date());
  const currentMonth = format(currentDate, 'yyyy-MM');

  // Transactions form state
  const [showForm, setShowForm] = useState(false);
  const [showCategoryManager, setShowCategoryManager] = useState(false);
  const [type, setType] = useState<'expense' | 'income'>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [note, setNote] = useState('');

  const { income, expense, balance, categoryExpenses } = useMemo(() => {
    const expensesByCategory: Record<string, number> = {};
    const res = transactions
      .filter(t => t.date.startsWith(currentMonth))
      .reduce((acc, curr) => {
        if (curr.type === 'income') {
          acc.income += curr.amount;
          acc.balance += curr.amount;
        } else {
          acc.expense += curr.amount;
          acc.balance -= curr.amount;
          if (!expensesByCategory[curr.category]) expensesByCategory[curr.category] = 0;
          expensesByCategory[curr.category] += curr.amount;
        }
        return acc;
      }, { income: 0, expense: 0, balance: 0 });
      
    const catExp = Object.entries(expensesByCategory).map(([cat, amount]) => ({ name: cat, value: amount })).sort((a, b) => b.value - a.value);
    return { ...res, categoryExpenses: catExp };
  }, [transactions, currentMonth]);

  const totalBudget = useMemo(() => {
    return budgets
      .filter(b => b.month === currentMonth)
      .reduce((acc, curr) => acc + curr.amount, 0);
  }, [budgets, currentMonth]);

  const remainingBudget = totalBudget - expense;

  const handleOpenForm = () => {
    setShowForm(prev => {
      if (!prev) setCategory(type === 'expense' && categories.length > 0 ? categories[0] : (type === 'income' ? '給料' : ''));
      return !prev;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount))) return;

    try {
      await addTransaction({
        type,
        amount: Number(amount),
        category: category || (type === 'expense' && categories.length > 0 ? categories[0] : '給料'),
        date,
        note
      });
      
      setAmount('');
      setNote('');
      setShowForm(false);
      showToast('記録を追加しました');
    } catch (error) {
      console.error(error);
      showToast('記録の追加に失敗しました', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteTransaction(id);
      showToast('削除しました');
    } catch (error) {
      console.error(error);
      showToast('削除に失敗しました', 'error');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <header className="flex flex-col md:flex-row md:justify-between md:items-end border-b-2 border-natural-border pb-3 mb-6 gap-4">
        <div>
          <h2 className="text-[28px] md:text-3xl font-bold text-natural-primary font-serif italic mb-2 md:mb-1">家計簿</h2>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setCurrentDate(subMonths(currentDate, 1))}
              className="p-1 hover:bg-natural-bg rounded border border-natural-light-border text-natural-sand transition"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="text-lg font-bold text-natural-primary min-w-[6rem] text-center">
              {format(currentDate, 'yyyy年 MM月')}
            </div>
            <button 
              onClick={() => setCurrentDate(addMonths(currentDate, 1))}
              className="p-1 hover:bg-natural-bg rounded border border-natural-light-border text-natural-sand transition"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
        <button 
          onClick={handleOpenForm}
          className="px-4 py-2 bg-natural-accent text-white rounded-lg hover:opacity-90 font-bold flex items-center justify-center gap-2 text-sm w-full md:w-auto"
        >
          {showForm ? 'キャンセル' : <><Plus className="w-4 h-4" /> クイック記帳</>}
        </button>
      </header>
      
      {showForm && (
        <div className="bg-natural-primary text-white rounded-[12px] shadow-sm p-6 mb-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex gap-4 mb-4">
              <button
                type="button"
                onClick={() => { setType('expense'); setCategory(categories.length > 0 ? categories[0] : ''); }}
                className={`flex-1 py-2 text-center rounded-lg font-bold transition ${type === 'expense' ? 'bg-white/20 text-white' : 'bg-transparent text-white/60 hover:bg-white/10'}`}
              >
                支出
              </button>
              <button
                type="button"
                onClick={() => { setType('income'); setCategory('給料'); }}
                className={`flex-1 py-2 text-center rounded-lg font-bold transition ${type === 'income' ? 'bg-white/20 text-white' : 'bg-transparent text-white/60 hover:bg-white/10'}`}
              >
                収入
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm uppercase tracking-wider text-white/80 mb-1">日付</label>
                <input type="date" value={date} onChange={e => setDate(e.target.value)} required className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-md text-white text-base [&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert" />
              </div>
              <div>
                <label className="block text-sm uppercase tracking-wider text-white/80 mb-1">金額 (¥)</label>
                <input type="number" value={amount} onChange={e => setAmount(e.target.value)} required placeholder="0" className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-md text-white font-serif text-base placeholder:text-white/40" />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-sm uppercase tracking-wider text-white/80">カテゴリ</label>
                  {type === 'expense' && (
                    <button type="button" onClick={() => setShowCategoryManager(true)} className="text-white/60 hover:text-white text-xs flex items-center gap-1">
                      <Edit2 className="w-3 h-3" /> 編集
                    </button>
                  )}
                </div>
                <input 
                  type="text" 
                  value={category} 
                  onChange={e => setCategory(e.target.value)} 
                  list="category-suggestions"
                  required 
                  placeholder={type === 'expense' ? '食費など' : '給料など'}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-md text-white text-base placeholder:text-white/40" 
                />
                <datalist id="category-suggestions">
                  {type === 'expense' ? (
                    categories.map(cat => <option key={cat} value={cat} />)
                  ) : (
                    ['給料', '副業', 'お小遣い', 'その他'].map(cat => <option key={cat} value={cat} />)
                  )}
                </datalist>
              </div>
              <div>
                <label className="block text-sm uppercase tracking-wider text-white/80 mb-1">メモ (任意)</label>
                <input type="text" value={note} onChange={e => setNote(e.target.value)} placeholder="スーパーなど" className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-md text-white text-base placeholder:text-white/40" />
              </div>
            </div>

            <button type="submit" className="w-full py-3 bg-natural-accent text-white rounded-lg font-bold text-base mt-4 hover:opacity-90 active:scale-[0.98] transition-transform">
              記録する
            </button>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-transparent text-right">
          <p className="text-sm font-bold uppercase tracking-[0.1em] text-natural-sand mb-1">総収入</p>
          <p className="text-3xl font-bold font-serif text-natural-value">¥{income.toLocaleString()}</p>
        </div>
        <div className="bg-transparent text-right">
          <p className="text-sm font-bold uppercase tracking-[0.1em] text-natural-sand mb-1">総支出</p>
          <p className="text-3xl font-bold font-serif text-natural-sand">¥{expense.toLocaleString()}</p>
        </div>
        <div className="bg-transparent text-right">
          <p className="text-sm font-bold uppercase tracking-[0.1em] text-natural-sand mb-1">残金</p>
          <p className="text-4xl font-bold font-serif text-natural-value">¥{balance.toLocaleString()}</p>
        </div>
      </div>

      <div className="bg-white rounded-[16px] shadow-card border border-natural-light-border p-6 mt-8">
        <h3 className="text-2xl font-bold text-natural-primary font-serif mb-4 border-l-4 border-natural-accent pl-3">仕分け（予算）進捗</h3>
        <div className="mb-4">
          <div className="flex justify-between items-end mb-2">
            <span className="font-bold text-natural-text text-sm uppercase tracking-wider">全体予算</span>
            <span className="font-bold font-serif text-natural-value text-xl md:text-2xl">¥{totalBudget.toLocaleString()}</span>
          </div>
          <div className="w-full bg-[#E5E5E5] rounded-full h-1 mt-2">
            <div 
              className={`h-full rounded-full transition-all ${remainingBudget < 0 ? 'bg-natural-sand' : 'bg-natural-leaf'}`} 
              style={{ width: `${Math.min((expense / Math.max(totalBudget, 1)) * 100, 100)}%` }}
            ></div>
          </div>
          <p className="text-sm text-right mt-2 text-natural-sand font-bold uppercase tracking-wider">
            残り ¥{Math.max(remainingBudget, 0).toLocaleString()} {remainingBudget < 0 && `(¥${Math.abs(remainingBudget).toLocaleString()} 超過)`}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-[16px] shadow-card border border-natural-light-border p-6 mt-8">
        <h3 className="text-2xl font-bold text-natural-primary font-serif mb-4 border-l-4 border-natural-accent pl-3">カテゴリ別支出</h3>
        {categoryExpenses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center mt-6">
            <div className="h-64 mb-4 md:mb-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryExpenses}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {categoryExpenses.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: number) => `¥${value.toLocaleString()}`}
                    contentStyle={{ borderRadius: '8px', border: '1px solid #E5E0D8', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-4">
              {categoryExpenses.map((cExp, idx) => (
                <div key={cExp.name} className="flex justify-between items-center border-b border-natural-light-border pb-2 last:border-0 last:pb-0">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                    <span className="font-bold text-natural-text text-sm">{cExp.name}</span>
                  </div>
                  <span className="font-serif font-bold text-natural-sand">¥{cExp.value.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-center text-sm text-natural-sand py-4">今月の支出はまだありません</p>
        )}
      </div>

      <div className="bg-white rounded-[16px] shadow-card border border-natural-light-border overflow-hidden mt-8">
        <h3 className="text-xl font-bold text-natural-primary font-serif p-6 border-b border-natural-light-border">最近の入出金 {currentMonth}</h3>
        <ul className="divide-y divide-natural-light-border max-h-[500px] overflow-y-auto">
          {transactions.filter(t => t.date.startsWith(currentMonth)).map(t => (
            <li key={t.id} className="p-4 flex items-center justify-between hover:bg-natural-bg transition">
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center border ${t.type === 'expense' ? 'bg-[#FDFCF8] border-natural-accent text-natural-accent' : 'bg-[#F8F9F0] border-natural-leaf text-natural-leaf'}`}>
                  {t.type === 'expense' ? <ArrowDownRight className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                </div>
                <div>
                  <p className="font-bold text-[#5C4033] text-base">{t.category}</p>
                  <p className="text-sm text-natural-sand">{t.date} {t.note && `• ${t.note}`}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className={`font-serif text-xl font-bold ${t.type === 'expense' ? 'text-natural-value' : 'text-natural-leaf'}`}>
                  {t.type === 'expense' ? '-' : '+'}¥{t.amount.toLocaleString()}
                </span>
                <button onClick={() => handleDelete(t.id)} className="text-natural-sand hover:text-red-400 p-2 transition">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </li>
          ))}
          {transactions.filter(t => t.date.startsWith(currentMonth)).length === 0 && (
            <div className="p-12 text-center text-natural-sand text-sm">
              まだ履歴がありません。
            </div>
          )}
        </ul>
      </div>

      <CategoryManager isOpen={showCategoryManager} onClose={() => setShowCategoryManager(false)} />
    </div>
  );
}

