import React, { useState } from 'react';
import { Estimate, EstimateStatus, ActivePage } from '../types';
import {
  FileText,
  Search,
  Filter,
  Eye,
  Edit,
  Trash2,
  Receipt,
  Save,
  CheckCircle2,
  Clock,
  XCircle,
  FilePlus,
} from 'lucide-react';

interface EstimateListProps {
  estimates: Estimate[];
  onPreview: (estimate: Estimate) => void;
  onEdit: (estimate: Estimate) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, newStatus: EstimateStatus) => void;
  onGenerateBillFromEstimate: (estimate: Estimate) => void;
  onSaveToBillHistory?: (estimate: Estimate) => void;
  onPageChange: (page: ActivePage) => void;
}

export const EstimateList: React.FC<EstimateListProps> = ({
  estimates,
  onPreview,
  onEdit,
  onDelete,
  onStatusChange,
  onGenerateBillFromEstimate,
  onSaveToBillHistory,
  onPageChange,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Filter logic
  const filteredEstimates = estimates.filter((e) => {
    const matchesSearch =
      e.estimateNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.mobileNumber.includes(searchQuery);

    const matchesStatus = statusFilter === 'ALL' || e.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleDeleteConfirm = (id: string, estNo: string) => {
    if (window.confirm(`Are you sure you want to delete estimate "${estNo}"?`)) {
      onDelete(id);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-600/20 border border-blue-500/40 rounded-xl text-blue-400">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Estimate Management</h2>
            <p className="text-xs text-slate-400">
              View, edit, filter, approve, or generate bills for saved estimates.
            </p>
          </div>
        </div>

        <button
          onClick={() => onPageChange('create-estimate')}
          className="flex items-center justify-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow transition-all cursor-pointer"
        >
          <FilePlus className="w-4 h-4" />
          + Create Estimate
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-950/60 p-4 rounded-xl border border-slate-800">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search estimate no, customer..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-xs text-slate-400 font-semibold uppercase">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">All Statuses ({estimates.length})</option>
            <option value="Pending">Pending ({estimates.filter((e) => e.status === 'Pending').length})</option>
            <option value="Approved">Approved ({estimates.filter((e) => e.status === 'Approved').length})</option>
            <option value="Partial">Partial ({estimates.filter((e) => e.status === 'Partial').length})</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-slate-800 rounded-xl">
        <table className="w-full text-left text-sm text-slate-200">
          <thead className="bg-slate-950 text-xs font-bold uppercase text-slate-400 border-b border-slate-800">
            <tr>
              <th className="py-3.5 px-4">#</th>
              <th className="py-3.5 px-4">Estimate No</th>
              <th className="py-3.5 px-4">Customer Name</th>
              <th className="py-3.5 px-4">Date</th>
              <th className="py-3.5 px-4 text-right">Amount (₹)</th>
              <th className="py-3.5 px-4 text-center">Status</th>
              <th className="py-3.5 px-4 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 bg-slate-900/50">
            {filteredEstimates.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-500 text-xs">
                  No estimate records found.
                </td>
              </tr>
            ) : (
              filteredEstimates.map((est, idx) => (
                <tr key={est.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-4 text-xs font-bold text-slate-500">
                    {idx + 1}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-amber-300">
                    {est.estimateNumber}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-white">{est.customerName}</div>
                    <div className="text-[11px] text-slate-400">Ph: {est.mobileNumber}</div>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-300">
                    {est.date}
                  </td>
                  <td className="py-3.5 px-4 text-right font-black text-white">
                    ₹{est.totalAmount.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <select
                      value={est.status}
                      onChange={(e) => onStatusChange(est.id, e.target.value as EstimateStatus)}
                      className={`text-xs font-bold px-2.5 py-1 rounded-full border focus:outline-none cursor-pointer ${
                        est.status === 'Approved'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                          : est.status === 'Pending'
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                          : 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                      }`}
                    >
                      <option value="Pending" className="bg-slate-900 text-amber-300">
                        Pending
                      </option>
                      <option value="Approved" className="bg-slate-900 text-emerald-300">
                        Approved
                      </option>
                      <option value="Partial" className="bg-slate-900 text-cyan-300">
                        Partial
                      </option>
                    </select>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        onClick={() => onPreview(est)}
                        className="p-1.5 bg-blue-600/20 hover:bg-blue-600/40 text-blue-300 rounded-lg transition-colors cursor-pointer"
                        title="View / Print Preview"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => onEdit(est)}
                        className="p-1.5 bg-amber-500/20 hover:bg-amber-500/40 text-amber-300 rounded-lg transition-colors cursor-pointer"
                        title="Edit Estimate"
                      >
                        <Edit className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() =>
                          onSaveToBillHistory
                            ? onSaveToBillHistory(est)
                            : onGenerateBillFromEstimate(est)
                        }
                        className="p-1.5 bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-300 rounded-lg transition-colors cursor-pointer flex items-center justify-center"
                        title="Save to Bill & Go to Bill History"
                      >
                        <Save className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleDeleteConfirm(est.id, est.estimateNumber)}
                        className="p-1.5 bg-rose-500/20 hover:bg-rose-500/40 text-rose-300 rounded-lg transition-colors cursor-pointer"
                        title="Delete Estimate"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
