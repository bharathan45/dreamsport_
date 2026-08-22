import React, { useState, useEffect } from 'react';
import { Estimate, Bill, ShopInfo, PaymentStatus, PaymentMethod } from '../types';
import { generateNextBillNumber } from '../services/storage';
import { exportSingleBillPDF } from '../services/pdfExport';
import { shareBillPDFViaWhatsApp } from '../services/whatsappShare';
import { Receipt, Save, Printer, ArrowLeft, CheckCircle, Clock, AlertCircle, Download, MessageSquare, CheckCircle2 } from 'lucide-react';
import { DreamSportsLogo } from './DreamSportsLogo';
import { Signature } from './Signature';

interface BillProcessingProps {
  approvedEstimates: Estimate[];
  bills: Bill[];
  selectedEstimate: Estimate | null;
  shopInfo: ShopInfo;
  onSaveBill: (bill: Bill) => void;
  onBack: () => void;
}

export const BillProcessing: React.FC<BillProcessingProps> = ({
  approvedEstimates,
  bills,
  selectedEstimate,
  shopInfo,
  onSaveBill,
  onBack,
}) => {
  const [currentEstimate, setCurrentEstimate] = useState<Estimate | null>(selectedEstimate);
  const [billNumber, setBillNumber] = useState('');
  const [date, setDate] = useState('');
  const [receivedAmount, setReceivedAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI / GPay / PhonePe');
  const [transactionId, setTransactionId] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [savedBillObj, setSavedBillObj] = useState<Bill | null>(null);
  const [shareStatus, setShareStatus] = useState<string | null>(null);

  useEffect(() => {
    if (selectedEstimate) {
      setCurrentEstimate(selectedEstimate);
      setReceivedAmount(selectedEstimate.totalAmount); // Default to full payment
      if (selectedEstimate.paymentMethod) {
        setPaymentMethod(selectedEstimate.paymentMethod);
      }
      setTransactionId(selectedEstimate.transactionId || '');
    } else if (approvedEstimates.length > 0) {
      setCurrentEstimate(approvedEstimates[0]);
      setReceivedAmount(approvedEstimates[0].totalAmount);
      if (approvedEstimates[0].paymentMethod) {
        setPaymentMethod(approvedEstimates[0].paymentMethod);
      }
      setTransactionId(approvedEstimates[0].transactionId || '');
    }
    const today = new Date().toISOString().split('T')[0];
    setDate(today);
    setBillNumber(generateNextBillNumber(bills));
    setIsSaved(false);
  }, [selectedEstimate, approvedEstimates, bills]);

  const handleEstimateSelect = (estId: string) => {
    const est = approvedEstimates.find((e) => e.id === estId) || null;
    setCurrentEstimate(est);
    if (est) {
      setReceivedAmount(est.totalAmount);
      if (est.paymentMethod) {
        setPaymentMethod(est.paymentMethod);
      }
      setTransactionId(est.transactionId || '');
    }
    setIsSaved(false);
  };

  if (!currentEstimate) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl text-center space-y-4">
        <div className="w-12 h-12 bg-amber-500/20 text-amber-400 rounded-full flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold text-white">No Approved Estimates Available</h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto">
          To generate a bill, an estimate must first be set to <strong>Approved</strong> in the Estimate Management list.
        </p>
        <button
          onClick={onBack}
          className="px-4 py-2 bg-blue-600 text-white font-bold text-xs rounded-xl cursor-pointer"
        >
          Go to Estimate Management
        </button>
      </div>
    );
  }

  const totalAmount = currentEstimate.totalAmount;
  const remainingAmount = Math.max(0, totalAmount - (receivedAmount || 0));

  let paymentStatus: PaymentStatus = 'Pending';
  if (receivedAmount >= totalAmount && totalAmount > 0) {
    paymentStatus = 'Paid';
  } else if (receivedAmount > 0) {
    paymentStatus = 'Partial';
  }

  const handleSaveBill = (): Bill => {
    const newBill: Bill = {
      id: `BILL_${Date.now()}`,
      billNumber,
      estimateId: currentEstimate.id,
      estimateNumber: currentEstimate.estimateNumber,
      date,
      customerName: currentEstimate.customerName,
      mobileNumber: currentEstimate.mobileNumber,
      items: currentEstimate.items,
      totalAmount,
      receivedAmount: Number(receivedAmount) || 0,
      remainingAmount,
      paymentStatus,
      paymentMethod,
      transactionId: paymentMethod !== 'Cash' && transactionId.trim() ? transactionId.trim() : undefined,
      createdAt: new Date().toISOString(),
    };
    onSaveBill(newBill);
    setIsSaved(true);
    setSavedBillObj(newBill);
    return newBill;
  };

  const handleWhatsAppSendPDF = async () => {
    let billToExport = savedBillObj;
    if (!billToExport || !isSaved) {
      billToExport = handleSaveBill();
    }
    setShareStatus('Generating invoice PDF...');
    const result = await shareBillPDFViaWhatsApp(billToExport, shopInfo);
    if (result.success) {
      if (result.method === 'web-share') {
        setShareStatus('PDF shared successfully!');
      } else {
        setShareStatus('PDF downloaded & WhatsApp opened! Send the downloaded PDF in the chat.');
      }
      setTimeout(() => setShareStatus(null), 4000);
    }
  };

  const handleDownloadPDF = () => {
    let billToExport = savedBillObj;
    if (!billToExport || !isSaved) {
      billToExport = handleSaveBill();
    }
    exportSingleBillPDF(billToExport, shopInfo);
  };

  const handlePrint = () => {
    if (!isSaved) {
      handleSaveBill();
    }
    setTimeout(() => {
      window.print();
    }, 150);
  };

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-2xl shadow-xl">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => handleSaveBill()}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {isSaved ? 'Bill Saved ✔' : 'Save Bill'}
          </button>

          {/* WhatsApp Direct PDF Button */}
          <button
            onClick={handleWhatsAppSendPDF}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-950/40 transition-all cursor-pointer"
            title={`Send PDF invoice directly to WhatsApp (${currentEstimate.mobileNumber})`}
          >
            <MessageSquare className="w-4 h-4 text-emerald-200" />
            Send PDF to WhatsApp
          </button>

          <button
            onClick={handleDownloadPDF}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white font-bold text-xs rounded-xl shadow-lg transition-all cursor-pointer"
            title="Download PDF Bill directly to device"
          >
            <Download className="w-4 h-4 text-amber-300" />
            Download PDF
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:opacity-95 text-white font-bold text-xs rounded-xl shadow-lg transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4 text-amber-300" />
            Print Bill
          </button>
        </div>
      </div>

      {shareStatus && (
        <div className="no-print flex items-center gap-2.5 p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-300 text-xs shadow-md">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{shareStatus}</span>
        </div>
      )}

      {/* Select Approved Estimate Banner */}
      <div className="no-print bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-600/20 border border-emerald-500/40 rounded-xl text-emerald-400">
              <Receipt className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Generate Bill / Payment Processing</h2>
              <p className="text-xs text-slate-400">Select an approved estimate to generate bill and enter received amount.</p>
            </div>
          </div>

          <div className="w-full sm:w-72">
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
              Select Approved Estimate:
            </label>
            <select
              value={currentEstimate.id}
              onChange={(e) => handleEstimateSelect(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-amber-300 font-bold text-xs focus:outline-none focus:border-blue-500"
            >
              {approvedEstimates.map((est) => (
                <option key={est.id} value={est.id}>
                  {est.estimateNumber} - {est.customerName} (₹{est.totalAmount})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Payment Calculation Box */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 bg-slate-950/80 p-4 rounded-xl border border-slate-800">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase">
              Total Amount
            </label>
            <p className="text-xl font-black text-white mt-1">
              ₹{totalAmount.toLocaleString('en-IN')}
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-amber-300 uppercase">
              Received Amount (Manual Entry) <span className="text-rose-400">*</span>
            </label>
            <input
              type="number"
              min="0"
              value={receivedAmount}
              onChange={(e) => {
                setReceivedAmount(parseFloat(e.target.value) || 0);
                setIsSaved(false);
              }}
              className="w-full mt-1 px-3 py-1.5 bg-slate-900 border border-amber-500/50 rounded-lg text-amber-300 font-bold text-base focus:outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase">
              Remaining Amount (Auto Calc)
            </label>
            <p className={`text-xl font-black mt-1 ${remainingAmount > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
              ₹{remainingAmount.toLocaleString('en-IN')}
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase">
              Payment Status
            </label>
            <div className="mt-1">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                  paymentStatus === 'Paid'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : paymentStatus === 'Partial'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                }`}
              >
                {paymentStatus === 'Paid' ? (
                  <CheckCircle className="w-3.5 h-3.5" />
                ) : (
                  <Clock className="w-3.5 h-3.5" />
                )}
                {paymentStatus}
              </span>
            </div>
          </div>
        </div>

        {/* Payment Method Selector & Transaction ID Input */}
        <div className="space-y-3 pt-2 border-t border-slate-800">
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
            <span className="font-semibold uppercase text-slate-400">Payment Method:</span>
            {(['UPI / GPay / PhonePe', 'Cash', 'Card', 'Bank Transfer'] as PaymentMethod[]).map((method) => (
              <label key={method} className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === method}
                  onChange={() => {
                    setPaymentMethod(method);
                    if (method === 'Cash') {
                      setTransactionId('');
                    }
                    setIsSaved(false);
                  }}
                  className="text-blue-600 focus:ring-blue-500"
                />
                <span className={paymentMethod === method ? 'font-bold text-amber-300' : ''}>{method}</span>
              </label>
            ))}
          </div>

          {/* Conditional Transaction ID input */}
          {paymentMethod !== 'Cash' && (
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 bg-slate-950 p-3 rounded-lg border border-blue-500/30">
              <label className="text-xs font-semibold text-blue-300 uppercase whitespace-nowrap">
                Transaction / UTR ID <span className="text-[10px] text-slate-400 font-normal lowercase">(UPI/Card/Bank Ref)</span>:
              </label>
              <input
                type="text"
                placeholder={
                  paymentMethod === 'UPI / GPay / PhonePe'
                    ? 'Enter UPI Ref / 12-digit UTR Number'
                    : paymentMethod === 'Card'
                    ? 'Enter Card Auth / Transaction Reference'
                    : 'Enter IMPS / NEFT Transfer Ref No'
                }
                value={transactionId}
                onChange={(e) => {
                  setTransactionId(e.target.value);
                  setIsSaved(false);
                }}
                className="flex-1 px-3 py-1.5 bg-slate-900 border border-blue-500/40 rounded-lg text-blue-200 font-mono text-xs focus:outline-none focus:border-blue-400 placeholder:text-slate-600"
              />
            </div>
          )}
        </div>
      </div>

      {/* Official Printable Bill Document */}
      <div className="printable-document bg-white text-slate-900 rounded-2xl p-8 sm:p-12 shadow-2xl border border-slate-300 max-w-4xl mx-auto space-y-6 font-sans">
        {/* Bill Header */}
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

        {/* Bill Title Badge */}
        <div className="text-center py-2 bg-slate-900 text-white rounded-lg">
          <h2 className="text-xl font-black tracking-widest uppercase text-amber-400">
            TAX INVOICE / BILL
          </h2>
        </div>

        {/* Customer & Bill Meta */}
        <div className="grid grid-cols-2 gap-4 bg-slate-50 border border-slate-300 p-4 rounded-lg text-sm">
          <div>
            <p className="text-xs text-slate-500 font-bold uppercase">Customer Name</p>
            <p className="font-bold text-slate-900 text-base">{currentEstimate.customerName}</p>
            <p className="text-xs text-slate-700 mt-1">Mobile: <strong>{currentEstimate.mobileNumber}</strong></p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-500 font-bold uppercase">Bill No</p>
            <p className="font-black text-blue-900 text-base">{billNumber}</p>
            <p className="text-xs text-slate-600">Estimate Ref: <strong>{currentEstimate.estimateNumber}</strong></p>
            <p className="text-xs text-slate-700 mt-0.5">Date: <strong>{date}</strong></p>
          </div>
        </div>

        {/* Bill Products Table */}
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
              {currentEstimate.items.map((item, idx) => (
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
                  Total Bill Amount
                </td>
                <td className="border border-slate-900 p-2 text-right text-base">
                  ₹{totalAmount.toLocaleString('en-IN')}
                </td>
              </tr>
              <tr className="bg-emerald-50 text-emerald-900 font-bold">
                <td colSpan={4} className="border border-slate-900 p-2 text-right uppercase text-xs">
                  Received Amount ({paymentMethod}
                  {paymentMethod !== 'Cash' && transactionId ? ` - Ref: ${transactionId}` : ''})
                </td>
                <td className="border border-slate-900 p-2 text-right text-base">
                  ₹{receivedAmount.toLocaleString('en-IN')}
                </td>
              </tr>
              <tr className="bg-slate-900 text-white font-black">
                <td colSpan={4} className="border border-slate-900 p-2.5 text-right uppercase text-xs tracking-wider">
                  Remaining Due / Balance
                </td>
                <td className="border border-slate-900 p-2.5 text-right text-base text-amber-300">
                  ₹{remainingAmount.toLocaleString('en-IN')}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Terms & Signature */}
        <div className="flex flex-col sm:flex-row items-end justify-between pt-8 border-t border-slate-300 gap-6">
          <div>
            <p className="text-xs font-bold text-slate-800 italic">
              Thank You for Shopping at DREAM SPORTS!
            </p>
            <p className="text-[10px] text-slate-500 mt-1">
              * Goods once sold can be exchanged within 7 days with original bill. Payment Status: <strong>{paymentStatus.toUpperCase()}</strong>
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
