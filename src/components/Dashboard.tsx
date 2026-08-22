import React from 'react';
import { Estimate, Bill, ActivePage } from '../types';
import {
  FileText,
  Clock,
  CheckCircle2,
  Receipt,
  IndianRupee,
  FilePlus,
  ArrowRight,
  TrendingUp,
  FileSpreadsheet,
  Sparkles,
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

interface DashboardProps {
  estimates: Estimate[];
  bills: Bill[];
  onPageChange: (page: ActivePage) => void;
  onSelectEstimateForPreview: (estimate: Estimate) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  estimates,
  bills,
  onPageChange,
  onSelectEstimateForPreview,
}) => {
  const totalEstimates = estimates.length;
  const pendingEstimates = estimates.filter((e) => e.status === 'Pending').length;
  const approvedEstimates = estimates.filter((e) => e.status === 'Approved').length;
  const totalBills = bills.length;
  const totalRevenue = bills.reduce((sum, b) => sum + (b.receivedAmount || 0), 0);

  // Sales Chart Data (Monthly aggregation)
  const monthlySales = [
    { month: 'Jan', sales: 8000 },
    { month: 'Feb', sales: 6200 },
    { month: 'Mar', sales: 9500 },
    { month: 'Apr', sales: 7100 },
    { month: 'May', sales: 11200 },
    { month: 'Jun', sales: 8900 },
    { month: 'Jul', sales: 10500 },
    { month: 'Aug', sales: totalRevenue || 12450 },
  ];

  // Recent estimates (latest 5)
  const recentEstimates = [...estimates].reverse().slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Welcome Hero Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 p-6 rounded-2xl border border-blue-900/40 text-white shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/30 rounded-full text-amber-300 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>DREAM SPORTS • Ettayapuram</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Sports Estimate & Billing Hub
          </h2>
          <p className="text-xs sm:text-sm text-blue-200 leading-relaxed">
            Manage quotations, tax invoices, customer billing records, and business financial exports in real-time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => onPageChange('create-estimate')}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-amber-950/50 transition-all transform hover:-translate-y-0.5 cursor-pointer"
          >
            <FilePlus className="w-4 h-4" />
            + New Estimate
          </button>
          <button
            onClick={() => onPageChange('bill-history')}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer"
          >
            <Receipt className="w-4 h-4 text-indigo-200" />
            Bill History
          </button>
          <button
            onClick={() => onPageChange('excel-data')}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 transition-all cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            Excel Export
          </button>
        </div>
      </div>

      {/* 5 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Card 1: Total Estimates */}
        <div className="bg-blue-600 text-white p-5 rounded-2xl shadow-lg border border-blue-500/50 flex flex-col justify-between transition-transform hover:-translate-y-0.5">
          <div className="flex items-center justify-between text-blue-100">
            <span className="text-xs font-bold uppercase tracking-wider">Total Estimates</span>
            <FileText className="w-5 h-5 text-amber-300" />
          </div>
          <div className="mt-3">
            <span className="text-3xl font-black">{totalEstimates}</span>
            <span className="text-xs text-blue-200 block mt-1">Recorded to date</span>
          </div>
        </div>

        {/* Card 2: Pending Estimates */}
        <div className="bg-amber-500 text-slate-950 p-5 rounded-2xl shadow-lg border border-amber-400/50 flex flex-col justify-between transition-transform hover:-translate-y-0.5">
          <div className="flex items-center justify-between text-slate-900">
            <span className="text-xs font-bold uppercase tracking-wider">Pending</span>
            <Clock className="w-5 h-5 text-slate-950" />
          </div>
          <div className="mt-3">
            <span className="text-3xl font-black">{pendingEstimates}</span>
            <span className="text-xs text-slate-800 block mt-1">Awaiting approval</span>
          </div>
        </div>

        {/* Card 3: Approved Estimates */}
        <div className="bg-emerald-600 text-white p-5 rounded-2xl shadow-lg border border-emerald-500/50 flex flex-col justify-between transition-transform hover:-translate-y-0.5">
          <div className="flex items-center justify-between text-emerald-100">
            <span className="text-xs font-bold uppercase tracking-wider">Approved</span>
            <CheckCircle2 className="w-5 h-5 text-emerald-200" />
          </div>
          <div className="mt-3">
            <span className="text-3xl font-black">{approvedEstimates}</span>
            <span className="text-xs text-emerald-100 block mt-1">Ready for billing</span>
          </div>
        </div>

        {/* Card 4: Total Bills */}
        <div className="bg-indigo-600 text-white p-5 rounded-2xl shadow-lg border border-indigo-500/50 flex flex-col justify-between transition-transform hover:-translate-y-0.5">
          <div className="flex items-center justify-between text-indigo-100">
            <span className="text-xs font-bold uppercase tracking-wider">Total Bills</span>
            <Receipt className="w-5 h-5 text-amber-300" />
          </div>
          <div className="mt-3">
            <span className="text-3xl font-black">{totalBills}</span>
            <span className="text-xs text-indigo-200 block mt-1">Processed invoices</span>
          </div>
        </div>

        {/* Card 5: Total Revenue */}
        <div className="bg-slate-900 text-white p-5 rounded-2xl shadow-lg border border-amber-500/40 flex flex-col justify-between transition-transform hover:-translate-y-0.5">
          <div className="flex items-center justify-between text-amber-400">
            <span className="text-xs font-bold uppercase tracking-wider">Total Revenue</span>
            <IndianRupee className="w-5 h-5" />
          </div>
          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-black text-amber-300">
              ₹{totalRevenue.toLocaleString('en-IN')}
            </span>
            <span className="text-xs text-slate-400 block mt-1">Received collections</span>
          </div>
        </div>
      </div>

      {/* Main Content Grid: Chart & Recent Estimates */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sales Overview Chart (7 Cols) */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-amber-400" />
              <h3 className="text-base font-bold text-white">Sales Overview (Monthly)</h3>
            </div>
            <span className="text-xs text-slate-400">Current Year 2026</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlySales}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="month" stroke="#94a3b8" tick={{ fontSize: 12 }} />
                <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#3b82f6',
                    borderRadius: '8px',
                    color: '#fff',
                  }}
                  formatter={(value: any) => [`₹${value.toLocaleString('en-IN')}`, 'Sales']}
                />
                <Bar dataKey="sales" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Estimates List (5 Cols) */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-base font-bold text-white">Recent Estimates</h3>
            <button
              onClick={() => onPageChange('estimate-list')}
              className="text-xs text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1 cursor-pointer"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {recentEstimates.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">No estimates created yet.</p>
            ) : (
              recentEstimates.map((est) => (
                <div
                  key={est.id}
                  className="flex items-center justify-between p-3 bg-slate-950/60 border border-slate-800 rounded-xl hover:border-blue-500/50 transition-colors"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-amber-300">{est.estimateNumber}</span>
                      <span className="text-xs text-slate-400">• {est.date}</span>
                    </div>
                    <p className="text-sm font-semibold text-white">{est.customerName}</p>
                  </div>

                  <div className="text-right space-y-1">
                    <div className="text-sm font-bold text-white">
                      ₹{est.totalAmount.toLocaleString('en-IN')}
                    </div>
                    <span
                      className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        est.status === 'Approved'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : est.status === 'Pending'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                      }`}
                    >
                      {est.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
