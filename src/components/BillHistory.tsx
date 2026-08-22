import React, { useState } from 'react';
import { Bill, ShopInfo, ActivePage } from '../types';
import { exportBillsReportPDF } from '../services/pdfExport';
import {
  Receipt,
  Search,
  Filter,
  Download,
  FileText,
} from 'lucide-react';

interface BillHistoryProps {
  bills: Bill[];
  shopInfo?: ShopInfo;
  onViewBill: (bill: Bill) => void;
  onPageChange: (page: ActivePage) => void;
  // Optional backwards-compatible props
  onUpdateBillPayment?: (billId: string, newReceivedAmount: number) => void;
  onUpdateBillStatus?: (billId: string, newStatus: any) => void;
  onDeleteBill?: (billId: string) => void;
}

export const BillHistory: React.FC<BillHistoryProps> = ({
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
  onViewBill,
  onPageChange,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const filteredBills = bills.filter((b) => {
    const matchesSearch =
      b.billNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.estimateNumber.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || b.paymentStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleExportAllPDF = () => {
    exportBillsReportPDF(filteredBills, shopInfo);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-600/20 border border-indigo-500/40 rounded-xl text-indigo-400">
            <Receipt className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Bill History & Invoices</h2>
            <p className="text-xs text-slate-400">
              Synced directly with Estimate List. Status & amounts reflect estimate records in real-time.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleExportAllPDF}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow transition-all cursor-pointer"
            title="Download PDF report of bills"
          >
            <Download className="w-4 h-4" />
            Export Bills (PDF)
          </button>

          <button
            onClick={() => onPageChange('estimate-list')}
            className="flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow transition-all cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            Go to Estimate List
          </button>
        </div>
      </div>

      {/* Search & Status Filter */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-950/60 p-4 rounded-xl border border-slate-800">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search bill no, customer..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-xs text-slate-400 font-semibold uppercase">Status Filter:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">All Bills ({bills.length})</option>
            <option value="Paid">Paid / Approved ({bills.filter((b) => b.paymentStatus === 'Paid').length})</option>
            <option value="Partial">Partial ({bills.filter((b) => b.paymentStatus === 'Partial').length})</option>
            <option value="Pending">Pending ({bills.filter((b) => b.paymentStatus === 'Pending').length})</option>
          </select>
        </div>
      </div>

      {/* Table without Action column & with static status badges directly mirroring Estimate List */}
      <div className="overflow-x-auto border border-slate-800 rounded-xl">
        <table className="w-full text-left text-sm text-slate-200">
          <thead className="bg-slate-950 text-xs font-bold uppercase text-slate-400 border-b border-slate-800">
            <tr>
              <th className="py-3.5 px-4">#</th>
              <th className="py-3.5 px-4">Bill No</th>
              <th className="py-3.5 px-4">Customer Name</th>
              <th className="py-3.5 px-4">Date</th>
              <th className="py-3.5 px-4 text-right">Total (₹)</th>
              <th className="py-3.5 px-4 text-right">Received (₹)</th>
              <th className="py-3.5 px-4 text-right">Remaining (₹)</th>
              <th className="py-3.5 px-4 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 bg-slate-900/50">
            {filteredBills.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-500 text-xs">
                  No bill history records found.
                </td>
              </tr>
            ) : (
              filteredBills.map((b, idx) => {
                return (
                  <tr
                    key={b.id}
                    onClick={() => onViewBill(b)}
                    className="hover:bg-slate-800/60 transition-colors cursor-pointer group"
                    title="Click to view tax invoice details"
                  >
                    <td className="py-3.5 px-4 text-xs font-bold text-slate-500">{idx + 1}</td>
                    <td className="py-3.5 px-4 font-bold text-indigo-300 group-hover:text-indigo-200">
                      {b.billNumber}
                      <span className="block text-[10px] text-slate-400 font-normal">Ref: {b.estimateNumber}</span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-white">
                      <div>{b.customerName}</div>
                      {b.mobileNumber && (
                        <div className="text-[11px] text-slate-400 font-normal">Ph: {b.mobileNumber}</div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-300">{b.date}</td>
                    <td className="py-3.5 px-4 text-right font-black text-white">
                      ₹{b.totalAmount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-emerald-400">
                      <div>₹{b.receivedAmount.toLocaleString('en-IN')}</div>
                      {b.paymentMethod && (
                        <div className="text-[10px] text-slate-400 font-normal">
                          {b.paymentMethod === 'Cash' ? 'Cash' : b.paymentMethod.split('/')[0].trim()}
                          {b.paymentMethod !== 'Cash' && b.transactionId && (
                            <span className="text-blue-400 block font-mono">Ref: {b.transactionId}</span>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-rose-400">
                      ₹{b.remainingAmount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${
                          b.paymentStatus === 'Paid'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : b.paymentStatus === 'Partial'
                            ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        }`}
                      >
                        {b.paymentStatus === 'Paid'
                          ? 'Approved (Paid)'
                          : b.paymentStatus === 'Partial'
                          ? 'Partial'
                          : 'Pending'}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
