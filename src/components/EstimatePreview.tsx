import React, { useState } from 'react';
import { Estimate, ShopInfo } from '../types';
import { DreamSportsLogo } from './DreamSportsLogo';
import { Signature } from './Signature';
import { exportSingleEstimatePDF } from '../services/pdfExport';
import { shareEstimatePDFViaWhatsApp } from '../services/whatsappShare';
import { Printer, ArrowLeft, Save, MessageSquare, Download, CheckCircle2 } from 'lucide-react';

interface EstimatePreviewProps {
  estimate: Estimate;
  shopInfo: ShopInfo;
  onBack: () => void;
  onSave?: (estimate: Estimate) => void;
}

export const EstimatePreview: React.FC<EstimatePreviewProps> = ({
  estimate,
  shopInfo,
  onBack,
  onSave,
}) => {
  const [shareStatus, setShareStatus] = useState<string | null>(null);

  const handlePrint = () => {
    window.print();
  };

  const isInvoice = !!estimate.isInvoice || !!estimate.billNumber;
  const received = estimate.receivedAmount !== undefined ? estimate.receivedAmount : 0;
  const balance = estimate.remainingAmount !== undefined
    ? estimate.remainingAmount
    : Math.max(0, estimate.totalAmount - received);

  // WhatsApp Share Action - Send PDF directly
  const handleWhatsAppShare = async () => {
    setShareStatus('Preparing PDF...');
    const result = await shareEstimatePDFViaWhatsApp(estimate, shopInfo);
    if (result.success) {
      if (result.method === 'web-share') {
        setShareStatus('PDF shared successfully!');
      } else {
        setShareStatus('PDF downloaded & WhatsApp opened! Attach the downloaded PDF in chat.');
      }
      setTimeout(() => setShareStatus(null), 4000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Bar Navigation Actions */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-2xl shadow-xl">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Create / List
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* WhatsApp Direct PDF Share Button */}
          <button
            onClick={handleWhatsAppShare}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-950/40 transition-all cursor-pointer"
            title={`Share PDF invoice directly to WhatsApp (${estimate.mobileNumber})`}
          >
            <MessageSquare className="w-4 h-4 text-white" />
            <span>Send PDF to WhatsApp</span>
          </button>

          {onSave && (
            <button
              onClick={() => onSave(estimate)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow transition-all cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Save Record
            </button>
          )}

          {/* Download PDF Button */}
          <button
            onClick={() => exportSingleEstimatePDF(estimate, shopInfo)}
            className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white font-bold text-xs rounded-xl shadow-lg transition-all cursor-pointer"
            title="Download PDF document"
          >
            <Download className="w-4 h-4 text-amber-300" />
            <span>Download PDF</span>
          </button>

          {/* Print Button */}
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs rounded-xl shadow-lg transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print</span>
          </button>
        </div>
      </div>

      {shareStatus && (
        <div className="no-print flex items-center gap-2.5 p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-300 text-xs shadow-md">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{shareStatus}</span>
        </div>
      )}

      {/* Printable Sheet Container */}
      <div className="printable-document bg-white text-slate-900 rounded-2xl p-8 sm:p-12 shadow-2xl border border-slate-300 max-w-4xl mx-auto space-y-6 font-sans">
        {/* Header Branding */}
        <div className="flex flex-col sm:flex-row items-center justify-between border-b-2 border-slate-900 pb-6 gap-4 text-center sm:text-left">
          <div className="flex items-center gap-4">
            <DreamSportsLogo size="md" customLogo={shopInfo.logoBase64} />
          </div>

          <div className="text-right space-y-1">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              {shopInfo.name}
            </h1>
            <p className="text-xs font-bold text-blue-900 uppercase tracking-widest">
              {shopInfo.tagline}
            </p>
            <p className="text-[11px] text-slate-600 max-w-sm leading-tight">
              {shopInfo.address}
            </p>
            <p className="text-[11px] text-slate-700 font-medium">
              Ph: {shopInfo.phone} | Email: {shopInfo.email}
            </p>
            {shopInfo.gstin && (
              <p className="text-[11px] text-slate-700 font-bold">
                GSTIN: {shopInfo.gstin}
              </p>
            )}
            {shopInfo.upiId && (
              <p className="text-[11px] text-blue-900 font-semibold">
                UPI ID: {shopInfo.upiId}
              </p>
            )}
          </div>
        </div>

        {/* Title Badge */}
        <div className={`text-center py-2 border rounded-lg ${isInvoice ? 'bg-emerald-50 border-emerald-300 text-emerald-950' : 'bg-slate-100 border-slate-300 text-slate-900'}`}>
          <h2 className="text-xl font-black tracking-widest uppercase">
            {isInvoice ? 'FORMAL TAX INVOICE / BILL' : 'ESTIMATE QUOTATION'}
          </h2>
        </div>

        {/* Customer & Document Details Grid */}
        <div className="grid grid-cols-2 gap-4 bg-slate-50 border border-slate-300 p-4 rounded-lg text-sm">
          <div>
            <p className="text-xs text-slate-500 font-bold uppercase">Customer Name</p>
            <p className="font-bold text-slate-900 text-base">{estimate.customerName}</p>
            <p className="text-xs text-slate-700 mt-1">Mobile: <strong>{estimate.mobileNumber}</strong></p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-500 font-bold uppercase">
              {isInvoice && estimate.billNumber ? 'Bill No / Invoice No' : 'Estimate No'}
            </p>
            <p className="font-black text-blue-900 text-base">
              {estimate.billNumber || estimate.estimateNumber}
            </p>
            <p className="text-xs text-slate-700 mt-1">Date: <strong>{estimate.date}</strong></p>
          </div>
        </div>

        {/* Product Items Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse border border-slate-900 text-sm">
            <thead>
              <tr className="bg-slate-200 text-slate-900 font-bold uppercase text-xs border-b border-slate-900">
                <th className="border border-slate-900 p-2.5 text-center w-12">S.NO</th>
                <th className="border border-slate-900 p-2.5">PRODUCT</th>
                <th className="border border-slate-900 p-2.5 text-center w-20">QTY</th>
                <th className="border border-slate-900 p-2.5 text-right w-28">RATE (RS)</th>
                <th className="border border-slate-900 p-2.5 text-right w-32">AMOUNT (RS)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-300">
              {estimate.items.map((item, idx) => (
                <tr key={item.id} className="text-slate-800">
                  <td className="border border-slate-400 p-2.5 text-center font-bold text-xs">
                    {idx + 1}
                  </td>
                  <td className="border border-slate-400 p-2.5 font-medium">
                    {item.productName}
                  </td>
                  <td className="border border-slate-400 p-2.5 text-center font-bold">
                    {item.quantity}
                  </td>
                  <td className="border border-slate-400 p-2.5 text-right">
                    ₹{item.rate.toLocaleString('en-IN')}
                  </td>
                  <td className="border border-slate-400 p-2.5 text-right font-bold text-slate-900">
                    ₹{item.amount.toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-slate-100 font-bold text-slate-900">
                <td colSpan={4} className="border border-slate-900 p-2 text-right uppercase text-xs">
                  Sub Total
                </td>
                <td className="border border-slate-900 p-2 text-right text-sm">
                  ₹{estimate.totalAmount.toLocaleString('en-IN')}
                </td>
              </tr>
              <tr className="bg-slate-900 text-white font-black">
                <td colSpan={4} className="border border-slate-900 p-2.5 text-right uppercase text-xs tracking-wider">
                  Total Amount
                </td>
                <td className="border border-slate-900 p-2.5 text-right text-base text-amber-300">
                  ₹{estimate.totalAmount.toLocaleString('en-IN')}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Payment Breakdown Box (if Formal Invoice or Payment is recorded) */}
        {(isInvoice || received > 0) && (
          <div className="bg-slate-50 border border-slate-300 rounded-lg p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <span className="text-slate-500 font-bold uppercase block">Payment Mode</span>
              <span className="font-bold text-slate-900 text-sm">
                {estimate.paymentMethod || 'UPI / Cash'}
              </span>
              {estimate.paymentMethod !== 'Cash' && estimate.transactionId && (
                <span className="block text-[11px] text-blue-700 font-mono font-semibold mt-0.5">
                  Ref: {estimate.transactionId}
                </span>
              )}
            </div>
            <div>
              <span className="text-slate-500 font-bold uppercase block">Received / Paid</span>
              <span className="font-black text-emerald-700 text-sm">
                ₹{received.toLocaleString('en-IN')}
              </span>
            </div>
            <div>
              <span className="text-slate-500 font-bold uppercase block">Balance Due</span>
              <span className={`font-black text-sm ${balance === 0 ? 'text-emerald-700' : 'text-amber-800'}`}>
                ₹{balance.toLocaleString('en-IN')}
              </span>
            </div>
            <div>
              <span className="text-slate-500 font-bold uppercase block">Payment Status</span>
              <span className={`font-black px-2 py-0.5 rounded text-[11px] uppercase inline-block mt-0.5 ${
                balance === 0
                  ? 'bg-emerald-100 text-emerald-800'
                  : received > 0
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-rose-100 text-rose-800'
              }`}>
                {estimate.paymentStatus || (balance === 0 ? 'Paid' : 'Pending')}
              </span>
            </div>
          </div>
        )}

        {/* Footer Statement & Signature */}
        <div className="flex flex-col sm:flex-row items-end justify-between pt-6 border-t border-slate-300 gap-6">
          <div>
            <p className="text-xs font-bold text-slate-700 italic">
              Thank You Visit Again...!
            </p>
            <p className="text-[10px] text-slate-500 mt-1">
              * Official document generated by DREAM SPORTS. All sports equipment inspected for quality.
            </p>
          </div>

          <div className="text-center w-56 flex flex-col items-center">
            <p className="text-xs font-bold text-slate-900 uppercase">
              For {shopInfo.name || 'DREAM SPORTS'}
            </p>
            <div className="h-12 flex items-center justify-center my-1">
              <Signature
                width={155}
                height={46}
                color="#1d4ed8"
                customSignature={shopInfo.signatureBase64}
                signatoryName={shopInfo.signatoryName}
              />
            </div>
            <div className="border-b border-slate-900 w-full"></div>
            <p className="text-[11px] font-semibold text-slate-600 mt-1">
              {shopInfo.signatoryName ? `${shopInfo.signatoryName} (Authorized Signatory)` : 'Authorized Signatory'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
