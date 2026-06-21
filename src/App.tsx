import React, { useState } from 'react';
import { AuthProvider, useAuth } from './components/AuthProvider';
import { ToastProvider } from './contexts/ToastContext';
import { DataProvider } from './contexts/DataContext';
import { Wallet, Calendar as CalendarIcon, Coins, BookOpen } from 'lucide-react';
import Dashboard from './components/Dashboard';
import CalendarView from './components/CalendarView';
import Budgets from './components/Budgets';
import Memos from './components/Memos';

function MainLayout() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'calendar' | 'budgets' | 'memos'>('dashboard');

  if (loading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-natural-bg">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-natural-accent"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row h-[100dvh] bg-natural-bg overflow-hidden font-sans text-natural-text">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex w-64 flex-col bg-white border-r border-natural-border shadow-card z-10">
        <div className="h-20 flex items-center px-6 border-b border-natural-border">
          <Wallet className="w-6 h-6 text-natural-primary mr-3" />
          <span className="text-xl font-bold text-natural-primary font-serif italic">暮らしの帳簿</span>
        </div>
        <nav className="flex-1 px-4 py-4 space-y-1">
          <NavItem active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={<Wallet />} label="家計簿" />
          <NavItem active={activeTab === 'calendar'} onClick={() => setActiveTab('calendar')} icon={<CalendarIcon />} label="カレンダー" />
          <NavItem active={activeTab === 'budgets'} onClick={() => setActiveTab('budgets')} icon={<Coins />} label="仕分け (予算)" />
          <NavItem active={activeTab === 'memos'} onClick={() => setActiveTab('memos')} icon={<BookOpen />} label="メモ" />
        </nav>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        <header className="md:hidden flex-none h-14 bg-white border-b border-natural-border flex items-center px-4 shadow-sm z-10">
          <Wallet className="w-5 h-5 text-natural-primary mr-2" />
          <span className="font-bold text-natural-primary font-serif italic">暮らしの帳簿</span>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth overflow-x-hidden">
          {activeTab === 'dashboard' && <Dashboard />}
          {activeTab === 'calendar' && <CalendarView />}
          {activeTab === 'budgets' && <Budgets />}
          {activeTab === 'memos' && <Memos />}
        </main>

        {/* Bottom Nav for Mobile */}
        <nav className="md:hidden flex-none bg-white border-t border-natural-border flex justify-around p-1 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-4px_15px_rgba(0,0,0,0.03)] z-50">
          <MobileNavItem active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={<Wallet />} label="家計簿" />
          <MobileNavItem active={activeTab === 'calendar'} onClick={() => setActiveTab('calendar')} icon={<CalendarIcon />} label="カレンダー" />
          <MobileNavItem active={activeTab === 'budgets'} onClick={() => setActiveTab('budgets')} icon={<Coins />} label="仕分け" />
          <MobileNavItem active={activeTab === 'memos'} onClick={() => setActiveTab('memos')} icon={<BookOpen />} label="メモ" />
        </nav>
      </div>
    </div>
  );
}

function NavItem({ active, icon, label, onClick }: { active: boolean, icon: React.ReactNode, label: string, onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center w-full px-4 py-3 rounded-xl transition ${
        active ? 'bg-natural-bg text-natural-primary border-l-4 border-natural-accent rounded-l-none' : 'text-natural-text hover:bg-natural-bg hover:text-natural-primary'
      }`}
    >
      <div className={`w-5 h-5 mr-3 ${active ? 'text-natural-primary' : 'text-natural-sand'}`}>
        {icon}
      </div>
      <span className="font-medium text-sm">{label}</span>
    </button>
  );
}

function MobileNavItem({ active, icon, label, onClick }: { active: boolean, icon: React.ReactNode, label: string, onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center p-2 w-full ${
        active ? 'text-natural-primary' : 'text-natural-sand'
      }`}
    >
      <div className="w-5 h-5 mb-1">
        {icon}
      </div>
      <span className="text-[10px] font-medium">{label}</span>
    </button>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <ToastProvider>
          <MainLayout />
        </ToastProvider>
      </DataProvider>
    </AuthProvider>
  );
}
