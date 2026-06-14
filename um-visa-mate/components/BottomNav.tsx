import React from 'react';
import { Home, FileText, CreditCard, Bell } from 'lucide-react';
import { Tab } from '../types';

interface BottomNavProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onTabChange }) => {
  const navItems = [
    { id: 'HOME', icon: Home, label: 'Home' },
    { id: 'DOCUMENTS', icon: FileText, label: 'Documents' },
    { id: 'PAYMENT', icon: CreditCard, label: 'Payment' },
    { id: 'CONTACT', icon: Bell, label: 'Contact' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 px-6 py-3 pb-6 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-50 transition-colors">
      <div className="flex justify-between items-center max-w-md mx-auto">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id as Tab)}
              className="flex flex-col items-center gap-1 min-w-[64px]"
            >
              <div className={`p-1.5 rounded-full transition-colors ${isActive ? 'bg-um-blue/10 dark:bg-blue-500/20' : 'bg-transparent'}`}>
                <Icon 
                  size={24} 
                  className={`transition-colors ${isActive ? 'text-um-blue dark:text-blue-400 fill-um-blue dark:fill-blue-400' : 'text-slate-400 dark:text-slate-600'}`} 
                  strokeWidth={isActive ? 2.5 : 2}
                />
              </div>
              <span className={`text-[10px] font-medium ${isActive ? 'text-um-blue dark:text-blue-400' : 'text-slate-400 dark:text-slate-600'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default BottomNav;