import React from 'react';
import { User } from '../types';
import { ShieldCheck, Database, Cpu, History, Code2, LogOut, Sparkles, User as UserIcon } from 'lucide-react';

interface NavbarProps {
  currentUser: User | null;
  activeTab: 'detect' | 'history' | 'dataset' | 'models' | 'code';
  setActiveTab: (tab: 'detect' | 'history' | 'dataset' | 'models' | 'code') => void;
  onOpenAuth: () => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentUser, activeTab, setActiveTab, onOpenAuth, onLogout }) => (
  <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-40">
    <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center text-white">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <div>
          <span className="font-bold text-lg text-white">AI Detector</span>
          <span className="ml-2 text-[10px] px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">Grad Project</span>
        </div>
      </div>

      <nav className="hidden md:flex gap-1 bg-slate-950/60 p-1 rounded-xl border border-slate-800">
        {[
          { id: 'detect', label: 'Detector', icon: Sparkles },
          { id: 'history', label: 'History', icon: History },
          { id: 'dataset', label: 'Dataset (10K)', icon: Database },
          { id: 'models', label: 'CNN Models', icon: Cpu },
          { id: 'code', label: 'Python Pipeline', icon: Code2 },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium ${
                activeTab === tab.id ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </nav>

      <div>
        {currentUser ? (
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-300">{currentUser.name}</span>
            <button onClick={onLogout} className="p-1.5 text-slate-400 hover:text-red-400">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button onClick={onOpenAuth} className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-bold rounded-lg">
            Sign In
          </button>
        )}
      </div>
    </div>
  </header>
);
