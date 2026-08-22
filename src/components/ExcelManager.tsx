import React from 'react';
import { Estimate, Bill, ShopInfo } from '../types';
import {
  exportEstimatesToExcel,
  exportEstimateItemsToExcel,
  exportBillsToExcel,
  exportCustomersToExcel,
  exportAllDataToExcel,
} from '../services/excelExport';
import { exportBillsReportPDF, exportEstimatesReportPDF } from '../services/pdfExport';
import { FileSpreadsheet, Download, Database, CheckCircle, Table, FileDown } from 'lucide-react';

interface ExcelManagerProps {
  estimates: Estimate[];
  bills: Bill[];
  shopInfo?: ShopInfo;
}

export const ExcelManager: React.FC<ExcelManagerProps> = ({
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
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-600/20 border border-emerald-500/40 rounded-xl text-emerald-400">
            <FileSpreadsheet className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Data Management & Export Center</h2>
            <p className="text-xs text-slate-400">
              Export store database to Microsoft Excel (.xlsx) workbooks or download formatted PDF reports.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => exportBillsReportPDF(bills, shopInfo)}
            className="flex items-center gap-1.5 px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all cursor-pointer"
          >
            <FileDown className="w-4 h-4" />
            Download PDF Report
          </button>

          <button
            onClick={() => exportAllDataToExcel(estimates, bills)}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Download Master Excel (.XLSX)
          </button>
        </div>
      </div>

      {/* Auto Save Status Banner */}
      <div className="bg-emerald-950/40 border border-emerald-500/30 p-4 rounded-xl flex items-center gap-3">
        <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
        <div className="text-xs text-emerald-200">
          <strong className="text-white block font-semibold">Local Data Persistence Active:</strong>
          All estimates, items, bills, and payment records are saved automatically in standard Excel-compatible structures.
        </div>
      </div>

      {/* Grid of Individual Sheet Download Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Card 1: Customers */}
        <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 hover:border-emerald-500/50 transition-colors flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Table className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-bold text-white">Customers Sheet</h3>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
              Customers.xlsx
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Export unique customer roster, phone numbers, estimate counts, and total revenue spent.
          </p>
          <button
            onClick={() => exportCustomersToExcel(estimates, bills)}
            className="w-full py-2 bg-slate-800 hover:bg-emerald-600 text-slate-200 hover:text-white font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export Customers
          </button>
        </div>

        {/* Card 2: Estimates */}
        <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 hover:border-emerald-500/50 transition-colors flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Table className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-bold text-white">Estimates Sheet</h3>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
              Estimates.xlsx
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Export master estimate headers, estimate numbers, dates, customer info, and total amounts.
          </p>
          <button
            onClick={() => exportEstimatesToExcel(estimates)}
            className="w-full py-2 bg-slate-800 hover:bg-emerald-600 text-slate-200 hover:text-white font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export Estimates
          </button>
        </div>

        {/* Card 3: Estimate Items */}
        <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 hover:border-emerald-500/50 transition-colors flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Table className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-bold text-white">Estimate Items Sheet</h3>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
              Estimate_Items.xlsx
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Export line-by-line item breakdown with manually entered products, quantities, rates, and amounts.
          </p>
          <button
            onClick={() => exportEstimateItemsToExcel(estimates)}
            className="w-full py-2 bg-slate-800 hover:bg-emerald-600 text-slate-200 hover:text-white font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export Items Breakdown
          </button>
        </div>

        {/* Card 4: Bills */}
        <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 hover:border-emerald-500/50 transition-colors flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Table className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-bold text-white">Bills Sheet</h3>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
              Bills.xlsx
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Export generated tax invoices, bill numbers, dates, customer references, and totals.
          </p>
          <button
            onClick={() => exportBillsToExcel(bills)}
            className="w-full py-2 bg-slate-800 hover:bg-emerald-600 text-slate-200 hover:text-white font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export Bills
          </button>
        </div>

        {/* Card 5: Master Workbook */}
        <div className="bg-slate-950 p-5 rounded-xl border border-emerald-500/40 hover:border-emerald-400 transition-colors flex flex-col justify-between space-y-4 md:col-span-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-bold text-amber-300">Complete Store Database Workbook</h3>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
              Multi-Sheet XLSX
            </span>
          </div>
          <p className="text-xs text-slate-300">
            Export a single consolidated Excel workbook with tabs for Estimates, Estimate Items, and Bills.
          </p>
          <button
            onClick={() => exportAllDataToExcel(estimates, bills)}
            className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:opacity-95 text-white font-bold text-xs rounded-lg shadow-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" /> Download Complete Database
          </button>
        </div>
      </div>
    </div>
  );
};
