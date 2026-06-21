import React, { useState, useMemo, useEffect } from 'react';
import { useAppContext } from '../contexts/DataContext';
import { useToast } from '../contexts/ToastContext';
import { format, subMonths, addMonths } from 'date-fns';
import { Coins, Plus, Trash2, Edit2, ChevronLeft, ChevronRight } from 'lucide-react';
import CategoryManager from './CategoryManager';

export default function Budgets() {
  const { budgets, setBudget, categories, transactions } = useAppContext();
  const { showToast } = useToast();
  const [currentDate, setCurrentDate] = useState(new Date());
  const currentMonth = format(currentDate, 'yyyy-MM');
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [showCategoryManager, setShowCategoryManager] = useState(false);
  
  const [editingBudget, setEditingBudget] = useState<string | null>(null);
  const [editAmount, setEditAmount] = useState('');

  const currentBudgets = useMemo(() => {
    return budgets.filter(b => b.month === currentMonth);
  }, [budgets, currentMonth]);

  const categorySpent = useMemo(() => {
    const spent: Record<string, number> = {};
    const thisMonthTxs = transactions.filter(t => t.date.startsWith(currentMonth) && t.type === 'expense');
    for (const tx of thisMonthTxs) {
      if (!spent[tx.category]) spent[tx.category] = 0;
      spent[tx.category] += tx.amount;
    }
    return spent;
  }, [transactions, currentMonth]);

  const totalBudget = currentBudgets.reduce((acc, curr) => acc + curr.amount, 0);

  const handleEditClick = (cat: string, currentAmnt: number) => {
    setEditingBudget(cat);
    setEditAmount(currentAmnt.toString());
  };

  const handleSaveEdit = async (cat: string) => {
    if (!editAmount || isNaN(Number(editAmount))) return;
    try {
      await setBudget({
        month: currentMonth,
        category: cat,
        amount: Number(editAmount)
      });
      setEditingBudget(null);
      showToast(`${cat}の予算を更新しました`);
    } catch (error) {
      console.error('Budget update error:', error);
      showToast('更新に失敗しました', 'error');
    }
  };

  const handleAddBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount))) return;
    
    try {
      await setBudget({
        month: currentMonth,
        category,
        amount: Number(amount)
      });
      setAmount('');
      showToast(`${category}の仕分けを保存しました`);
    } catch (error) {
      console.error('Budget save error:', error);
      showToast(`仕分けの保存に失敗しました`, 'error');
    }
  };

  const handleRemoveBudget = async (cat: string) => {
    try {
      await setBudget({
        month: currentMonth,
        category: cat,
        amount: 0
      });
      showToast(`${cat}の仕分けを削除しました`);
    } catch (error) {
      console.error('Budget delete error:', error);
      showToast('削除に失敗しました', 'error');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between border-b-2 border-natural-border pb-3 mb-6 gap-4">
        <h2 className="text-[28px] font-bold text-natural-primary font-serif border-l-4 border-natural-accent pl-3 leading-tight mb-2 md:mb-0">
          仕分け (予算)
        </h2>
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

      <div className="bg-white rounded-[16px] shadow-card border border-natural-light-border p-6 mt-8">
        <form onSubmit={handleAddBudget} className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <div className="flex justify-between items-center mb-1">
              <label className="block text-sm uppercase tracking-wider text-natural-sand">カテゴリ</label>
              <button type="button" onClick={() => setShowCategoryManager(true)} className="text-natural-sand hover:text-natural-primary text-xs flex items-center gap-1">
                <Edit2 className="w-3 h-3" /> 編集
              </button>
            </div>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              list="budget-categories"
              placeholder="食費など"
              required
              className="w-full px-3 py-2 border border-natural-border rounded-lg bg-natural-bg text-natural-text text-base focus:outline-none focus:border-natural-accent"
            />
            <datalist id="budget-categories">
              {categories.map(cat => (
                <option key={cat} value={cat} />
              ))}
            </datalist>
          </div>
          <div className="flex-1 w-full">
            <label className="block text-sm uppercase tracking-wider text-natural-sand mb-1">予算金額 (¥)</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              className="w-full px-3 py-2 border border-natural-border rounded-lg bg-natural-bg text-natural-text font-serif text-base focus:outline-none focus:border-natural-accent"
              required
            />
          </div>
          <button 
            type="submit"
            className="w-full md:w-auto px-6 py-2 bg-natural-accent text-white rounded-lg hover:opacity-90 active:scale-95 transition-transform text-base font-bold flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            追加・更新
          </button>
        </form>
      </div>

      <div className="mb-4 flex justify-between items-end border-b border-natural-border pb-2">
        <h3 className="font-bold text-natural-text uppercase tracking-wider text-xs">紙のメモ一覧</h3>
        <span className="text-xl font-bold font-serif text-natural-value">合計: ¥{totalBudget.toLocaleString()}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {currentBudgets.filter(b => b.amount > 0).map((b, i) => {
          const spent = categorySpent[b.category] || 0;
          const remaining = b.amount - spent;
          const percent = Math.min((spent / Math.max(b.amount, 1)) * 100, 100);
          
          return (
          <div key={b.id} className={`bg-natural-paper border-2 border-natural-border shadow-paper rounded-sm p-4 flex flex-col justify-between ${i % 2 === 0 ? '-rotate-1 hover:rotate-0' : 'rotate-1 hover:rotate-0'} transition-transform duration-200`}>
            <div className="flex justify-between items-start mb-2">
              <div className="flex-1">
                <h3 className="text-base font-bold text-[#5C4033] border-b border-dashed border-natural-accent pb-1 inline-block mb-1">{b.category}</h3>
                {editingBudget === b.category ? (
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <span className="text-xs text-natural-sand uppercase tracking-wider shrink-0">予算:</span>
                    <input
                      type="number"
                      value={editAmount}
                      onChange={(e) => setEditAmount(e.target.value)}
                      className="w-20 sm:w-24 px-2 py-1 border border-natural-border rounded bg-white text-natural-text text-sm focus:outline-none focus:border-natural-accent font-serif"
                      autoFocus
                    />
                    <div className="flex items-center gap-1">
                      <button 
                        onClick={() => handleSaveEdit(b.category)}
                        className="text-xs px-3 py-1.5 bg-natural-accent text-white rounded font-bold hover:opacity-90 transition"
                      >
                        保存
                      </button>
                      <button 
                        onClick={() => setEditingBudget(null)}
                        className="text-xs px-3 py-1.5 border border-natural-border text-natural-sand bg-white rounded font-bold hover:bg-natural-bg transition"
                      >
                        取消
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-xs text-natural-sand uppercase tracking-wider">予算: ¥{b.amount.toLocaleString()}</div>
                )}
              </div>
              <div className="flex gap-1 shrink-0 ml-2">
                <button 
                  onClick={() => handleEditClick(b.category, b.amount)}
                  className="text-natural-sand hover:text-natural-accent p-1 rounded transition"
                  title="編集"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => handleRemoveBudget(b.category)}
                  className="text-natural-sand hover:text-red-500 p-1 rounded transition"
                  title="削除"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="mt-4">
              <div className="flex justify-between items-end mb-1">
                <span className="text-xs text-natural-sand uppercase tracking-wider font-bold">残予算</span>
                <span className={`font-serif text-2xl text-right font-bold ${remaining < 0 ? 'text-natural-sand' : 'text-natural-value'}`}>
                  ¥{Math.max(0, remaining).toLocaleString()}
                </span>
              </div>
              <div className="h-1.5 bg-[#E5E5E5] rounded-full mt-1 overflow-hidden">
                <div className={`h-full ${remaining < 0 ? 'bg-natural-sand' : 'bg-natural-leaf'}`} style={{ width: `${percent}%` }}></div>
              </div>
              {remaining < 0 && (
                <div className="text-[10px] text-right mt-1 text-natural-sand font-bold">¥{Math.abs(remaining).toLocaleString()} 超過</div>
              )}
            </div>
          </div>
        )})}
        
        {currentBudgets.filter(b => b.amount > 0).length === 0 && (
          <div className="col-span-full p-8 text-center bg-natural-paper border border-dashed border-natural-sand text-natural-sand text-base rounded-xl shadow-none">
            まだこの月の仕分けがありません。上のフォームから追加してください。
          </div>
        )}
      </div>

      <CategoryManager isOpen={showCategoryManager} onClose={() => setShowCategoryManager(false)} />
    </div>
  );
}
