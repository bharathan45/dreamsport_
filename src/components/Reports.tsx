import React, { useState } from 'react';
import { Estimate, Bill, ShopInfo } from '../types';
import { exportAllDataToExcel } from '../services/excelExport';
import { exportBillsReportPDF } from '../services/pdfExport';
import {
  BarChart3,
  Calendar as CalendarIcon,
  IndianRupee,
  FileText,
  Receipt,
  Download,
  Filter,
  CheckCircle,
  Clock,
  Printer,
  CalendarRange,
  ArrowRight,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface ReportsProps {
  estimates: Estimate[];
  bills: Bill[];
  shopInfo?: ShopInfo;
}

export const Reports: React.FC<ReportsProps> = ({
  estimates,
  bills,
  shopInfo = {
    name: 'DREAM SPORTS',
    tagline: 'DREAM IT..! BELIEVE IT..! ACHIEVE IT..!',
    systemTitle: 'Estimate Bill Processing System',
    address: '259/1. MAIN BAZAR, OPP.GOAT MARKET, ETTAYAPURAM, TUTICORIN - 628902.',
    phone: '82201 16428 / 90436 36428',
    email: 'dreamsportstn69@gmail.com',
    instagram: 'dreamsports_tn69',
  },
}) => {
  const getTodayStr = () => new Date().toISOString().split('T')[0];
  const getFirstOfMonthStr = () => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().split('T')[0];
  };

  const [fromDate, setFromDate] = useState('2026-08-01');
  const [toDate, setToDate] = useState(getTodayStr());
  const [activePreset, setActivePreset] = useState<string>('month');

  // Quick Preset Handlers
  const handlePreset = (preset: string) => {
    setActivePreset(preset);
    const now = new Date();
    const today = now.toISOString().split('T')[0];

    if (preset === 'today') {
      setFromDate(today);
      setToDate(today);
    } else if (preset === 'yesterday') {
      const y = new Date();
      y.setDate(y.getDate() - 1);
      const yStr = y.toISOString().split('T')[0];
      setFromDate(yStr);
      setToDate(yStr);
    } else if (preset === 'last7') {
      const d7 = new Date();
      d7.setDate(d7.getDate() - 6);
      setFromDate(d7.toISOString().split('T')[0]);
      setToDate(today);
    } else if (preset === 'month') {
      setFromDate(getFirstOfMonthStr());
      setToDate(today);
    } else if (preset === 'lastMonth') {
      const firstLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const lastLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
      setFromDate(firstLastMonth.toISOString().split('T')[0]);
      setToDate(lastLastMonth.toISOString().split('T')[0]);
    } else if (preset === 'year') {
      setFromDate('2026-01-01');
      setToDate(today);
    } else if (preset === 'all') {
      setFromDate('2025-01-01');
      setToDate('2030-12-31');
    }
  };

  // Filter estimates and bills by date range
  const filteredEstimates = estimates.filter(
    (e) => e.date >= fromDate && e.date <= toDate
  );
  const filteredBills = bills.filter(
    (b) => b.date >= fromDate && b.date <= toDate
  );

  const totalSales = filteredBills.reduce((sum, b) => sum + b.totalAmount, 0);
  const totalReceived = filteredBills.reduce((sum, b) => sum + b.receivedAmount, 0);
  const totalPending = filteredBills.reduce((sum, b) => sum + b.remainingAmount, 0);

  // Prepare Chart Data
  const salesByDateMap = new Map<string, number>();
  filteredBills.forEach((b) => {
    const existing = salesByDateMap.get(b.date) || 0;
    salesByDateMap.set(b.date, existing + b.totalAmount);
  });

  const chartData = Array.from(salesByDateMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, amount]) => ({
      date,
      Sales: amount,
    }));

  const handleExportFilteredExcel = () => {
    exportAllDataToExcel(
      filteredEstimates,
      filteredBills,
      `DREAM_SPORTS_Report_${fromDate}_to_${toDate}.xlsx`
    );
  };

  const handleExportFilteredPDF = () => {
    exportBillsReportPDF(
      filteredBills,
      shopInfo,
      `DREAM SPORTS Report (${fromDate} to ${toDate})`
    );
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-500/20 border border-amber-500/40 rounded-xl text-amber-400">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Sales & Financial Reports</h2>
            <p className="text-xs text-slate-400">
              Filter store performance, total revenue, collections, and pending dues by custom calendar dates.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleExportFilteredPDF}
            className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white font-bold text-xs rounded-xl shadow-lg transition-all cursor-pointer"
            title="Download PDF format report for selected date range"
          >
            <Download className="w-4 h-4" />
            Export Report (PDF)
          </button>

          <button
            onClick={handleExportFilteredExcel}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all cursor-pointer"
            title="Download Excel spreadsheet for selected date range"
          >
            <Download className="w-4 h-4" />
            Export Excel (.xlsx)
          </button>
        </div>
      </div>

      {/* Interactive Calendar Date Range Filter Box */}
      <div className="bg-slate-950/80 p-5 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider">
            <CalendarRange className="w-4 h-4" />
            <span>Calendar Date Range Selector</span>
          </div>

          {/* Quick Presets Buttons */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-[11px] font-semibold text-slate-400 mr-1">Presets:</span>
            {[
              { id: 'today', label: 'Today' },
              { id: 'yesterday', label: 'Yesterday' },
              { id: 'last7', label: 'Last 7 Days' },
              { id: 'month', label: 'This Month' },
              { id: 'lastMonth', label: 'Last Month' },
              { id: 'year', label: 'Year 2026' },
              { id: 'all', label: 'All Time' },
            ].map((p) => (
              <button
                key={p.id}
                onClick={() => handlePreset(p.id)}
                className={`px-2.5 py-1 rounded-lg font-bold text-xs transition-all cursor-pointer ${
                  activePreset === p.id
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Start Date & End Date Pickers */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-3 pt-2 border-t border-slate-800/80">
          <div className="md:col-span-5 bg-slate-900/90 border border-slate-700/80 rounded-xl p-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-blue-500/20 text-blue-400 rounded-lg">
                <CalendarIcon className="w-4 h-4" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">
                  Start / From Date
                </label>
                <span className="text-xs font-semibold text-slate-200">
                  {fromDate || 'Select date'}
                </span>
              </div>
            </div>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => {
                setFromDate(e.target.value);
                setActivePreset('custom');
              }}
              className="px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-amber-300 font-bold text-xs focus:outline-none focus:border-amber-400 cursor-pointer"
            />
          </div>

          <div className="md:col-span-5 bg-slate-900/90 border border-slate-700/80 rounded-xl p-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg">
                <CalendarIcon className="w-4 h-4" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">
                  End / To Date
                </label>
                <span className="text-xs font-semibold text-slate-200">
                  {toDate || 'Select date'}
                </span>
              </div>
            </div>
            <input
              type="date"
              value={toDate}
              onChange={(e) => {
                setToDate(e.target.value);
                setActivePreset('custom');
              }}
              className="px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-amber-300 font-bold text-xs focus:outline-none focus:border-amber-400 cursor-pointer"
            />
          </div>

          <div className="md:col-span-2 bg-slate-900/50 border border-slate-800 rounded-xl p-3 flex flex-col justify-center items-center text-center">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Active Filter</span>
            <span className="text-xs font-black text-amber-400 mt-0.5">
              {filteredBills.length} Bills Found
            </span>
          </div>
        </div>
      </div>

      {/* 5 Filtered Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-slate-950 p-4 rounded-xl border border-blue-500/30">
          <span className="text-xs text-slate-400 font-semibold block uppercase">Total Sales Value</span>
          <span className="text-2xl font-black text-amber-300 mt-1 block">
            ₹{totalSales.toLocaleString('en-IN')}
          </span>
        </div>

        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
          <span className="text-xs text-slate-400 font-semibold block uppercase">Filtered Estimates</span>
          <span className="text-2xl font-black text-white mt-1 block">
            {filteredEstimates.length}
          </span>
        </div>

        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
          <span className="text-xs text-slate-400 font-semibold block uppercase">Filtered Bills</span>
          <span className="text-2xl font-black text-white mt-1 block">
            {filteredBills.length}
          </span>
        </div>

        <div className="bg-slate-950 p-4 rounded-xl border border-emerald-500/30">
          <span className="text-xs text-emerald-400 font-semibold block uppercase">Collections (Received)</span>
          <span className="text-2xl font-black text-emerald-400 mt-1 block">
            ₹{totalReceived.toLocaleString('en-IN')}
          </span>
        </div>

        <div className="bg-slate-950 p-4 rounded-xl border border-rose-500/30">
          <span className="text-xs text-rose-400 font-semibold block uppercase">Pending Balance Due</span>
          <span className="text-2xl font-black text-rose-400 mt-1 block">
            ₹{totalPending.toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      {/* Sales Trend Chart */}
      <div className="bg-slate-950/60 p-5 rounded-xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-amber-400" />
            <span>Daily Revenue Timeline ({fromDate} to {toDate})</span>
          </h3>
          <span className="text-xs font-semibold text-slate-400">
            {chartData.length} active sales dates
          </span>
        </div>

        <div className="h-64 w-full">
          {chartData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-xs text-slate-500">
              No sales records within the selected date range ({fromDate} to {toDate}).
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="date" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#f59e0b',
                    borderRadius: '8px',
                    color: '#fff',
                  }}
                  formatter={(value: any) => [`₹${value.toLocaleString('en-IN')}`, 'Sales']}
                />
                <Bar dataKey="Sales" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Tabular List of Filtered Bills in this Date Range */}
      <div className="bg-slate-950/60 rounded-xl border border-slate-800 overflow-hidden space-y-3 p-4">
        <h3 className="text-xs font-bold uppercase text-slate-300 tracking-wider">
          Bills Processed in this Range ({filteredBills.length})
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-200">
            <thead className="bg-slate-900 text-[11px] font-bold uppercase text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Bill No</th>
                <th className="py-2.5 px-3">Customer</th>
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3 text-right">Total (₹)</th>
                <th className="py-2.5 px-3 text-right">Received (₹)</th>
                <th className="py-2.5 px-3 text-right">Balance (₹)</th>
                <th className="py-2.5 px-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredBills.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-4 text-center text-slate-500">
                    No bills generated in this date window.
                  </td>
                </tr>
              ) : (
                filteredBills.map((b, idx) => (
                  <tr key={b.id} className="hover:bg-slate-900/50">
                    <td className="py-2 px-3 text-slate-500">{idx + 1}</td>
                    <td className="py-2 px-3 font-bold text-amber-300">{b.billNumber}</td>
                    <td className="py-2 px-3 font-semibold text-white">{b.customerName}</td>
                    <td className="py-2 px-3 text-slate-400">{b.date}</td>
                    <td className="py-2 px-3 text-right font-bold">₹{b.totalAmount.toLocaleString('en-IN')}</td>
                    <td className="py-2 px-3 text-right text-emerald-400 font-bold">₹{b.receivedAmount.toLocaleString('en-IN')}</td>
                    <td className="py-2 px-3 text-right text-rose-400 font-bold">₹{b.remainingAmount.toLocaleString('en-IN')}</td>
                    <td className="py-2 px-3 text-center">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        b.paymentStatus === 'Paid' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                      }`}>
                        {b.paymentStatus}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
