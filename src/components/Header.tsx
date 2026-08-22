import React from 'react';
import { DreamSportsLogo } from './DreamSportsLogo';
import { ShopInfo } from '../types';
import { MapPin, Phone, Mail, Instagram, ShieldCheck, LogOut } from 'lucide-react';

interface HeaderProps {
  shopInfo: ShopInfo;
  onLogout: () => void;
  adminName?: string;
}

export const Header: React.FC<HeaderProps> = ({ shopInfo, onLogout, adminName = 'Admin' }) => {
  return (
    <header className="no-print bg-gradient-to-r from-slate-950 via-blue-950 to-indigo-950 text-white shadow-xl border-b border-blue-500/30">
      {/* Top Contact & Branding Bar */}
      <div className="max-w-7xl mx-auto px-4 py-3 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-center justify-between gap-4">
        {/* Left: Store Branding */}
        <div className="flex items-center gap-4 text-center sm:text-left">
          <DreamSportsLogo size="md" customLogo={shopInfo.logoBase64} />
          <div className="hidden sm:block">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white drop-shadow-md">
              {shopInfo.name}
            </h1>
            <p className="text-xs sm:text-sm font-semibold text-amber-400 italic">
              {shopInfo.tagline}
            </p>
            <div className="mt-1 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-blue-600/30 border border-blue-400/40 text-[11px] text-blue-200 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              {shopInfo.systemTitle}
            </div>
          </div>
        </div>

        {/* Right: Contact Details & Admin Controls */}
        <div className="flex flex-col sm:flex-row items-center lg:items-end gap-3 text-xs text-blue-100">
          <div className="bg-blue-900/40 border border-blue-700/50 rounded-xl p-2.5 space-y-1 backdrop-blur-sm max-w-md">
            <div className="flex items-start gap-1.5 text-slate-200">
              <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
              <span className="line-clamp-2 leading-tight text-[11px]">{shopInfo.address}</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-blue-200">
              <span className="flex items-center gap-1">
                <Phone className="w-3 h-3 text-amber-400" /> {shopInfo.phone}
              </span>
              <span className="flex items-center gap-1">
                <Mail className="w-3 h-3 text-amber-400" /> {shopInfo.email}
              </span>
              <span className="flex items-center gap-1">
                <Instagram className="w-3 h-3 text-amber-400" /> {shopInfo.instagram}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 bg-amber-500/20 border border-amber-400/40 px-3 py-1.5 rounded-lg text-amber-300 font-medium text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>{adminName}</span>
            </div>
            <button
              onClick={onLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600/80 hover:bg-red-600 text-white font-medium text-xs rounded-lg shadow transition-colors cursor-pointer"
              title="Logout from Admin"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* System Title Banner */}
      <div className="bg-amber-500 text-blue-950 font-black text-center py-1 text-xs sm:text-sm uppercase tracking-widest border-y border-amber-400 shadow-inner">
        Estimate Bill Processing System (Admin Only)
      </div>
    </header>
  );
};
