import React, { useState, useMemo } from 'react';
import { useAppContext } from '../contexts/DataContext';
import { useToast } from '../contexts/ToastContext';
import { format } from 'date-fns';
import { ja } from 'date-fns/locale';
import { Plus, Trash2, Edit2, Save, X, Search, BookOpen, ChevronRight } from 'lucide-react';
import { Memo } from '../types';

type ViewMode = 'list' | 'edit' | 'view';

export default function Memos() {
  const { memos, loadingMemos, addMemo, updateMemo, deleteMemo } = useAppContext();
  const { showToast } = useToast();

  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedMemo, setSelectedMemo] = useState<Memo | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Editor state
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editDate, setEditDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [isSaving, setIsSaving] = useState(false);

  const filteredMemos = useMemo(() => {
    if (!searchQuery.trim()) return memos;
    const q = searchQuery.toLowerCase();
    return memos.filter(m =>
      m.title.toLowerCase().includes(q) || m.content.toLowerCase().includes(q)
    );
  }, [memos, searchQuery]);

  const openNew = () => {
    setSelectedMemo(null);
    setEditTitle('');
    setEditContent('');
    setEditDate(format(new Date(), 'yyyy-MM-dd'));
    setViewMode('edit');
  };

  const openEdit = (memo: Memo) => {
    setSelectedMemo(memo);
    setEditTitle(memo.title);
    setEditContent(memo.content);
    setEditDate(memo.date);
    setViewMode('edit');
  };

  const openView = (memo: Memo) => {
    setSelectedMemo(memo);
    setViewMode('view');
  };

  const handleSave = async () => {
    if (!editTitle.trim() && !editContent.trim()) return;
    setIsSaving(true);
    const now = new Date().toISOString();
    const title = editTitle.trim() || '無題のメモ';
    try {
      if (selectedMemo) {
        await updateMemo(selectedMemo.id, { title, content: editContent, date: editDate, updatedAt: now });
        showToast('メモを更新しました');
        setSelectedMemo(prev => prev ? { ...prev, title, content: editContent, date: editDate, updatedAt: now } : null);
      } else {
        await addMemo({ title, content: editContent, date: editDate, updatedAt: now });
        showToast('メモを保存しました');
      }
      setViewMode('list');
    } catch {
      showToast('保存に失敗しました', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteMemo(id);
      showToast('削除しました');
      if (viewMode !== 'list') setViewMode('list');
    } catch {
      showToast('削除に失敗しました', 'error');
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      return format(new Date(dateStr), 'yyyy年M月d日 (E)', { locale: ja });
    } catch {
      return dateStr;
    }
  };

  const formatUpdated = (iso: string) => {
    try {
      return format(new Date(iso), 'M/d HH:mm');
    } catch {
      return '';
    }
  };

  // ── Edit / New screen ──────────────────────────────────────────
  if (viewMode === 'edit') {
    return (
      <div className="max-w-2xl mx-auto pb-20">
        <div className="flex items-center justify-between mb-6 border-b-2 border-natural-border pb-3">
          <h2 className="text-2xl font-bold text-natural-primary font-serif italic">
            {selectedMemo ? 'メモを編集' : '新しいメモ'}
          </h2>
          <button
            onClick={() => setViewMode('list')}
            className="text-natural-sand hover:text-natural-primary transition p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-natural-sand mb-1">日付</label>
            <input
              type="date"
              value={editDate}
              onChange={e => setEditDate(e.target.value)}
              className="px-3 py-2 border border-natural-light-border rounded-lg text-natural-text bg-white focus:outline-none focus:ring-2 focus:ring-natural-accent/30 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-natural-sand mb-1">タイトル</label>
            <input
              type="text"
              value={editTitle}
              onChange={e => setEditTitle(e.target.value)}
              placeholder="無題のメモ"
              className="w-full px-4 py-3 border border-natural-light-border rounded-lg text-natural-text bg-white focus:outline-none focus:ring-2 focus:ring-natural-accent/30 text-lg font-bold placeholder:text-natural-sand/50 placeholder:font-normal"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-natural-sand mb-1">内容</label>
            <textarea
              value={editContent}
              onChange={e => setEditContent(e.target.value)}
              placeholder="ここにメモを書いてください…"
              rows={16}
              className="w-full px-4 py-3 border border-natural-light-border rounded-lg text-natural-text bg-white focus:outline-none focus:ring-2 focus:ring-natural-accent/30 resize-none text-sm leading-relaxed placeholder:text-natural-sand/50"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="flex-1 py-3 bg-natural-accent text-white rounded-lg font-bold flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50 transition"
            >
              <Save className="w-4 h-4" />
              {isSaving ? '保存中…' : '保存する'}
            </button>
            {selectedMemo && (
              <button
                onClick={() => handleDelete(selectedMemo.id)}
                className="px-4 py-3 border border-natural-light-border rounded-lg text-natural-sand hover:text-red-400 hover:border-red-200 transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── View screen ────────────────────────────────────────────────
  if (viewMode === 'view' && selectedMemo) {
    return (
      <div className="max-w-2xl mx-auto pb-20">
        <div className="flex items-center justify-between mb-6 border-b-2 border-natural-border pb-3">
          <button
            onClick={() => setViewMode('list')}
            className="text-natural-sand hover:text-natural-primary transition text-sm flex items-center gap-1"
          >
            ← 一覧へ
          </button>
          <div className="flex gap-2">
            <button
              onClick={() => openEdit(selectedMemo)}
              className="px-3 py-1.5 border border-natural-light-border rounded-lg text-natural-sand hover:text-natural-primary transition text-sm flex items-center gap-1"
            >
              <Edit2 className="w-3.5 h-3.5" /> 編集
            </button>
            <button
              onClick={() => handleDelete(selectedMemo.id)}
              className="px-3 py-1.5 border border-natural-light-border rounded-lg text-natural-sand hover:text-red-400 hover:border-red-200 transition text-sm flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" /> 削除
            </button>
          </div>
        </div>

        <div className="bg-white rounded-[16px] shadow-card border border-natural-light-border p-6 md:p-8">
          <p className="text-xs text-natural-sand mb-2">{formatDate(selectedMemo.date)}</p>
          <h2 className="text-2xl font-bold text-natural-primary font-serif mb-6">
            {selectedMemo.title || '無題のメモ'}
          </h2>
          <div className="text-natural-text text-sm leading-relaxed whitespace-pre-wrap">
            {selectedMemo.content || <span className="text-natural-sand italic">内容がありません</span>}
          </div>
          <p className="text-xs text-natural-sand/60 mt-8 text-right">
            最終更新: {formatUpdated(selectedMemo.updatedAt)}
          </p>
        </div>
      </div>
    );
  }

  // ── List screen ────────────────────────────────────────────────
  return (
    <div className="max-w-2xl mx-auto pb-20">
      <header className="flex flex-col md:flex-row md:justify-between md:items-end border-b-2 border-natural-border pb-3 mb-6 gap-4">
        <div>
          <h2 className="text-[28px] md:text-3xl font-bold text-natural-primary font-serif italic mb-1">メモ</h2>
          <p className="text-sm text-natural-sand">{memos.length} 件のメモ</p>
        </div>
        <button
          onClick={openNew}
          className="px-4 py-2 bg-natural-accent text-white rounded-lg hover:opacity-90 font-bold flex items-center justify-center gap-2 text-sm w-full md:w-auto"
        >
          <Plus className="w-4 h-4" /> 新しいメモ
        </button>
      </header>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-natural-sand" />
        <input
          type="text"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="メモを検索…"
          className="w-full pl-9 pr-4 py-2.5 border border-natural-light-border rounded-lg text-natural-text bg-white focus:outline-none focus:ring-2 focus:ring-natural-accent/30 text-sm"
        />
        {searchQuery && (
          <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-natural-sand hover:text-natural-primary">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {loadingMemos ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-natural-accent"></div>
        </div>
      ) : filteredMemos.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <BookOpen className="w-12 h-12 text-natural-sand/40 mb-4" />
          <p className="text-natural-sand font-bold mb-1">
            {searchQuery ? '検索結果がありません' : 'まだメモがありません'}
          </p>
          {!searchQuery && (
            <p className="text-sm text-natural-sand/70">「新しいメモ」から自由に書き留めましょう</p>
          )}
        </div>
      ) : (
        <ul className="space-y-3">
          {filteredMemos.map(memo => (
            <li key={memo.id}>
              <button
                onClick={() => openView(memo)}
                className="w-full bg-white rounded-[12px] shadow-card border border-natural-light-border p-4 hover:border-natural-accent/40 hover:shadow-md transition text-left group"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-natural-primary truncate">
                      {memo.title || '無題のメモ'}
                    </p>
                    <p className="text-xs text-natural-sand mt-0.5 mb-2">{formatDate(memo.date)}</p>
                    {memo.content && (
                      <p className="text-sm text-natural-text/70 line-clamp-2 leading-relaxed">
                        {memo.content}
                      </p>
                    )}
                  </div>
                  <ChevronRight className="w-4 h-4 text-natural-sand flex-shrink-0 mt-1 group-hover:text-natural-primary transition" />
                </div>
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-natural-light-border">
                  <span className="text-xs text-natural-sand/60">更新: {formatUpdated(memo.updatedAt)}</span>
                  <button
                    onClick={e => { e.stopPropagation(); handleDelete(memo.id); }}
                    className="text-natural-sand/40 hover:text-red-400 transition p-1 -mr-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
