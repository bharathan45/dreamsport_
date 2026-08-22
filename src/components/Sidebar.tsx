import React from 'react';
import { ActivePage, ShopInfo } from '../types';
import {
  LayoutDashboard,
  FilePlus,
  FileText,
  Receipt,
  BarChart3,
  FileSpreadsheet,
  Settings,
  LogOut,
  ChevronRight,
} from 'lucide-react';
import { DreamSportsLogo } from './DreamSportsLogo';

interface SidebarProps {
  activePage: ActivePage;
  onPageChange: (page: ActivePage) => void;
  onLogout: () => void;
  pendingCount?: number;
  shopInfo?: ShopInfo;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onPageChange,
  onLogout,
  pendingCount = 0,
  shopInfo,
}) => {
  const navItems = [
    {
      id: 'dashboard' as ActivePage,
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: 'create-estimate' as ActivePage,
      label: 'Create Estimate',
      icon: FilePlus,
      badge: null,
    },
    {
      id: 'estimate-list' as ActivePage,
      label: 'Estimate List',
      icon: FileText,
      badge: pendingCount > 0 ? `${pendingCount} Pending` : null,
    },
    {
      id: 'bill-history' as ActivePage,
      label: 'Bill History',
      icon: Receipt,
      badge: null,
    },
    {
      id: 'reports' as ActivePage,
      label: 'Reports',
      icon: BarChart3,
      badge: null,
    },
    {
      id: 'excel-data' as ActivePage,
      label: 'Excel Data',
      icon: FileSpreadsheet,
      badge: 'Export',
    },
    {
      id: 'settings' as ActivePage,
      label: 'Shop Settings',
      icon: Settings,
      badge: 'Config',
    },
  ];

  return (
    <aside className="no-print bg-slate-900 border-r border-slate-800 text-slate-200 w-full md:w-64 shrink-0 flex flex-col justify-between p-4 shadow-xl">
      <div className="space-y-6">
        {/* Logo Branding */}
        <div className="p-3 bg-slate-950/80 rounded-xl border border-blue-900/40 text-center flex flex-col items-center">
          <DreamSportsLogo size="sm" customLogo={shopInfo?.logoBase64} />
          <span className="text-[11px] font-bold text-amber-400 mt-1 uppercase tracking-wider">
            Admin Panel
          </span>
        </div>

        {/* Nav Links */}
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onPageChange(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-900/50 font-semibold'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-amber-300' : 'text-blue-400'}`} />
                  <span>{item.label}</span>
                </div>

                {item.badge ? (
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isActive
                        ? 'bg-amber-400 text-blue-950'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    }`}
                  >
                    {item.badge}
                  </span>
                ) : (
                  isActive && <ChevronRight className="w-4 h-4 text-amber-300" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Logout Action */}
      <div className="pt-4 border-t border-slate-800 mt-6">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-400 hover:bg-rose-950/30 hover:text-rose-300 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout System</span>
        </button>
      </div>
    </aside>
  );
};
