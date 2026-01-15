// /src/renderer/components/Sidebar.tsx

import React from 'react';
import {
  Home,
  Zap,
  Settings,
  FileText,
  LogOut,
} from 'lucide-react';

type PageType = 'dashboard' | 'tunnels' | 'settings' | 'logs';

interface SidebarProps {
  currentPage: PageType;
  onPageChange: (page: PageType) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentPage, onPageChange }) => {
  const menuItems = [
    { id: 'dashboard', label: 'لوحة التحكم', icon: Home },
    { id: 'tunnels', label: 'Tunnels', icon: Zap },
    { id: 'settings', label: 'الإعدادات', icon: Settings },
    { id: 'logs', label: 'السجلات', icon: FileText },
  ] as const;

  return (
    <div className="w-64 bg-slate-950 bg-opacity-50 border-r border-purple-500 border-opacity-30 p-6 flex flex-col">
      {/* Logo */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
          Smart n8n
        </h1>
        <p className="text-sm text-gray-400 mt-1">مدير متقدم</p>
      </div>

      {/* Menu */}
      <nav className="flex-1 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onPageChange(item.id as PageType)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                  : 'text-gray-300 hover:bg-slate-900 hover:bg-opacity-50'
              }`}
            >
              <Icon size={20} />
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-purple-500 border-opacity-30 pt-4">
        <button className="w-full flex items-center gap-3 px-4 py-3 text-gray-300 hover:bg-slate-900 hover:bg-opacity-50 rounded-lg transition-all duration-200">
          <LogOut size={20} />
          <span>خروج</span>
        </button>
      </div>
    </div>
  );
};
