import React, { useState } from 'react';
import { X, Plus } from 'lucide-react';
import { useAppContext } from '../contexts/DataContext';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function CategoryManager({ isOpen, onClose }: Props) {
  const { categories, saveCategories } = useAppContext();
  const [newCat, setNewCat] = useState('');

  if (!isOpen) return null;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCat.trim()) return;
    if (categories.includes(newCat.trim())) {
      setNewCat('');
      return;
    }
    await saveCategories([...categories, newCat.trim()]);
    setNewCat('');
  };

  const handleDelete = async (catToDelete: string) => {
    await saveCategories(categories.filter(c => c !== catToDelete));
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl overflow-hidden flex flex-col max-h-[80vh]">
        <div className="p-4 border-b border-natural-light-border flex items-center justify-between bg-natural-bg">
          <h3 className="font-bold text-natural-primary font-serif">カテゴリの編集</h3>
          <button onClick={onClose} className="p-1 hover:bg-natural-light-border rounded-full transition">
            <X className="w-5 h-5 text-natural-sand" />
          </button>
        </div>
        
        <div className="p-4 overflow-y-auto flex-1 bg-white">
          <form onSubmit={handleAdd} className="flex gap-2 mb-4">
            <input
              type="text"
              value={newCat}
              onChange={e => setNewCat(e.target.value)}
              placeholder="新しいカテゴリ..."
              className="flex-1 px-3 py-2 border border-natural-border rounded-lg text-sm focus:outline-none focus:border-natural-accent"
            />
            <button
              type="submit"
              disabled={!newCat.trim()}
              className="px-3 py-2 bg-natural-accent text-white rounded-lg disabled:opacity-50 hover:opacity-90 transition"
            >
              <Plus className="w-5 h-5" />
            </button>
          </form>

          <div className="space-y-2">
            {categories.map(cat => (
              <div key={cat} className="flex items-center justify-between p-2 rounded-lg bg-natural-bg border border-natural-light-border">
                <span className="text-sm font-bold text-natural-text">{cat}</span>
                <button
                  onClick={() => handleDelete(cat)}
                  className="p-1.5 text-natural-sand hover:text-red-500 hover:bg-white rounded-md transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
            {categories.length === 0 && (
              <p className="text-center text-sm text-natural-sand py-4">カテゴリがありません</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
