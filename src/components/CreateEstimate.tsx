import React, { useState, useEffect } from 'react';
import { Estimate, EstimateItem, Bill, ActivePage, PaymentMethod, PaymentStatus } from '../types';
import { generateNextEstimateNumber, generateNextBillNumber } from '../services/storage';
import {
  Plus,
  Trash2,
  Eye,
  Save,
  RotateCcw,
  AlertCircle,
  FilePlus,
  Calculator,
  Eraser,
  Share2,
  Printer,
  IndianRupee,
  CreditCard,
  Landmark,
  Smartphone,
  Banknote,
  Receipt,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';

interface CreateEstimateProps {
  estimates: Estimate[];
  bills?: Bill[];
  editingEstimate: Estimate | null;
  onSaveEstimate: (estimate: Estimate) => void;
  onSaveBill?: (bill: Bill) => void;
  onPreviewEstimate: (estimate: Estimate) => void;
  onPageChange: (page: ActivePage) => void;
}

export const CreateEstimate: React.FC<CreateEstimateProps> = ({
  estimates,
  bills = [],
  editingEstimate,
  onSaveEstimate,
  onSaveBill,
  onPreviewEstimate,
  onPageChange,
}) => {
  const [estimateNumber, setEstimateNumber] = useState('');
  const [date, setDate] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [items, setItems] = useState<EstimateItem[]>([]);
  const [validationError, setValidationError] = useState('');

  // Formal invoice conversion and payment tracking state
  const [isInvoiceMode, setIsInvoiceMode] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI / GPay / PhonePe');
  const [transactionId, setTransactionId] = useState('');
  const [receivedAmount, setReceivedAmount] = useState<number | string>(0);

  // Initialize or reset form
  useEffect(() => {
    if (editingEstimate) {
      setEstimateNumber(editingEstimate.estimateNumber);
      setDate(editingEstimate.date);
      setCustomerName(editingEstimate.customerName);
      setMobileNumber(editingEstimate.mobileNumber);
      setItems(editingEstimate.items);
      setIsInvoiceMode(!!editingEstimate.isInvoice);
      setPaymentMethod(editingEstimate.paymentMethod || 'UPI / GPay / PhonePe');
      setTransactionId(editingEstimate.transactionId || '');
      setReceivedAmount(editingEstimate.receivedAmount !== undefined ? editingEstimate.receivedAmount : 0);
    } else {
      const today = new Date().toISOString().split('T')[0];
      setEstimateNumber(generateNextEstimateNumber(estimates));
      setDate(today);
      setCustomerName('');
      setMobileNumber('');
      setIsInvoiceMode(false);
      setPaymentMethod('UPI / GPay / PhonePe');
      setTransactionId('');
      setReceivedAmount(0);
      setItems([
        {
          id: '1',
          productName: '',
          quantity: 1,
          rate: 0,
          amount: 0,
        },
      ]);
    }
    setValidationError('');
  }, [editingEstimate, estimates]);

  // Handle adding product row
  const handleAddRow = (pName = '', pRate = 0) => {
    const newItem: EstimateItem = {
      id: Date.now().toString() + Math.random().toString(36).substring(2, 5),
      productName: pName,
      quantity: 1,
      rate: pRate,
      amount: pRate * 1,
    };
    setItems((prev) => [...prev, newItem]);
  };

  // Handle row deletion
  const handleDeleteRow = (id: string) => {
    if (items.length <= 1) {
      setValidationError('At least one product item row is required.');
      return;
    }
    setItems(items.filter((item) => item.id !== id));
  };

  // Handle product field changes cleanly with full manual entry support
  const handleItemChange = (
    id: string,
    field: keyof EstimateItem,
    rawValue: string
  ) => {
    setValidationError('');
    setItems((prevItems) =>
      prevItems.map((item) => {
        if (item.id !== id) return item;

        const updatedItem = { ...item };

        if (field === 'productName') {
          updatedItem.productName = rawValue;
        } else if (field === 'quantity') {
          const qty = rawValue === '' ? 0 : parseInt(rawValue, 10);
          updatedItem.quantity = isNaN(qty) ? 0 : Math.max(0, qty);
          updatedItem.amount = updatedItem.quantity * (updatedItem.rate || 0);
        } else if (field === 'rate') {
          const rt = rawValue === '' ? 0 : parseFloat(rawValue);
          updatedItem.rate = isNaN(rt) ? 0 : Math.max(0, rt);
          updatedItem.amount = (updatedItem.quantity || 0) * updatedItem.rate;
        }

        return updatedItem;
      })
    );
  };

  // Live Calculations - Always listening to product inputs
  const totalAmount = items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const parsedReceived = typeof receivedAmount === 'string'
    ? (receivedAmount === '' ? 0 : parseFloat(receivedAmount) || 0)
    : Number(receivedAmount) || 0;
  const balanceAmount = Math.max(0, totalAmount - parsedReceived);

  let paymentStatus: PaymentStatus = 'Pending';
  if (parsedReceived >= totalAmount && totalAmount > 0) {
    paymentStatus = 'Paid';
  } else if (parsedReceived > 0) {
    paymentStatus = 'Partial';
  }

  // Quick set full payment
  const handleSetFullPayment = () => {
    setReceivedAmount(totalAmount);
  };

  const handleSetZeroPayment = () => {
    setReceivedAmount(0);
  };

  // Validation
  const validateForm = (): boolean => {
    if (!customerName.trim()) {
      setValidationError('Customer Name is required.');
      return false;
    }
    if (!mobileNumber.trim()) {
      setValidationError('Mobile Number is required.');
      return false;
    }
    if (items.length === 0) {
      setValidationError('Please add at least one product.');
      return false;
    }
    for (let i = 0; i < items.length; i++) {
      if (!items[i].productName.trim()) {
        setValidationError(`Please enter product name for Row #${i + 1}.`);
        return false;
      }
      if (items[i].quantity <= 0) {
        setValidationError(`Quantity for Row #${i + 1} must be greater than 0.`);
        return false;
      }
      if (items[i].rate < 0) {
        setValidationError(`Rate for Row #${i + 1} cannot be negative.`);
        return false;
      }
    }
    return true;
  };

  // Construct Estimate and Bill Objects
  const buildEstimateAndBill = () => {
    const generatedBillNum = isInvoiceMode
      ? (editingEstimate?.billNumber || generateNextBillNumber(bills))
      : undefined;

    const estObj: Estimate = {
      id: editingEstimate ? editingEstimate.id : `EST_${Date.now()}`,
      estimateNumber,
      date,
      customerName: customerName.trim(),
      mobileNumber: mobileNumber.trim(),
      items,
      totalAmount,
      status: isInvoiceMode ? 'Approved' : (editingEstimate ? editingEstimate.status : 'Pending'),
      createdAt: editingEstimate ? editingEstimate.createdAt : new Date().toISOString(),
      isInvoice: isInvoiceMode,
      billNumber: generatedBillNum,
      receivedAmount: parsedReceived,
      remainingAmount: balanceAmount,
      paymentStatus,
      paymentMethod: isInvoiceMode || parsedReceived > 0 ? paymentMethod : undefined,
      transactionId: paymentMethod !== 'Cash' && transactionId.trim() ? transactionId.trim() : undefined,
    };

    let billObj: Bill | null = null;
    if (isInvoiceMode && onSaveBill) {
      billObj = {
        id: editingEstimate?.billNumber ? `BILL_${editingEstimate.id}` : `BILL_${Date.now()}`,
        billNumber: generatedBillNum || 'BILL001',
        estimateId: estObj.id,
        estimateNumber: estObj.estimateNumber,
        date: estObj.date,
        customerName: estObj.customerName,
        mobileNumber: estObj.mobileNumber,
        items: estObj.items,
        totalAmount: estObj.totalAmount,
        receivedAmount: parsedReceived,
        remainingAmount: balanceAmount,
        paymentStatus,
        paymentMethod,
        transactionId: paymentMethod !== 'Cash' && transactionId.trim() ? transactionId.trim() : undefined,
        createdAt: new Date().toISOString(),
      };
    }

    return { estObj, billObj };
  };

  // Unified Save & Share / Print Action (Single Click)
  const handleSaveAndShare = () => {
    if (!validateForm()) return;
    const { estObj, billObj } = buildEstimateAndBill();
    onSaveEstimate(estObj);
    if (billObj && onSaveBill) {
      onSaveBill(billObj);
    }
    // Directly open unified preview for instant WhatsApp sharing and printing
    onPreviewEstimate(estObj);
  };

  // Quick Save Only Action
  const handleSaveOnly = () => {
    if (!validateForm()) return;
    const { estObj, billObj } = buildEstimateAndBill();
    onSaveEstimate(estObj);
    if (billObj && onSaveBill) {
      onSaveBill(billObj);
    }
    alert(
      isInvoiceMode
        ? `Invoice ${estObj.billNumber || estObj.estimateNumber} saved successfully!`
        : `Estimate ${estObj.estimateNumber} saved successfully!`
    );
    onPageChange(isInvoiceMode ? 'bill-history' : 'estimate-list');
  };

  const handleReset = () => {
    const today = new Date().toISOString().split('T')[0];
    setEstimateNumber(generateNextEstimateNumber(estimates));
    setDate(today);
    setCustomerName('');
    setMobileNumber('');
    setIsInvoiceMode(false);
    setPaymentMethod('UPI / GPay / PhonePe');
    setReceivedAmount(0);
    setItems([
      {
        id: Date.now().toString(),
        productName: '',
        quantity: 1,
        rate: 0,
        amount: 0,
      },
    ]);
    setValidationError('');
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-2xl space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl border ${isInvoiceMode ? 'bg-emerald-600/20 border-emerald-500/40 text-emerald-400' : 'bg-blue-600/20 border-blue-500/40 text-blue-400'}`}>
            {isInvoiceMode ? <Receipt className="w-6 h-6" /> : <FilePlus className="w-6 h-6" />}
          </div>
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              {editingEstimate
                ? `Edit ${isInvoiceMode ? 'Invoice' : 'Estimate'} (${editingEstimate.estimateNumber})`
                : isInvoiceMode
                ? 'Create Direct Formal Invoice'
                : 'Create Estimate Quotation'}
            </h2>
            <p className="text-xs text-slate-400">
              Manual product & rate entry with live balance calculation, payment mode selection, and one-click Save & Share.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Direct Invoice Conversion Toggle */}
          <button
            type="button"
            onClick={() => setIsInvoiceMode(!isInvoiceMode)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
              isInvoiceMode
                ? 'bg-emerald-600 text-white border-emerald-400 shadow-lg shadow-emerald-900/40'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-emerald-500 hover:text-emerald-300'
            }`}
            title="Toggle between Estimate and Formal Tax Invoice with payment recording"
          >
            <Receipt className="w-3.5 h-3.5" />
            <span>{isInvoiceMode ? 'Formal Invoice Mode (Active)' : 'Convert to Formal Invoice'}</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold cursor-pointer"
            title="Clear all fields"
          >
            <Eraser className="w-3.5 h-3.5 text-rose-400" />
            Clear
          </button>

          <button
            type="button"
            onClick={() => onPageChange('estimate-list')}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>

      {/* Validation Alert */}
      {validationError && (
        <div className="flex items-center gap-2 p-3 bg-rose-500/10 border border-rose-500/40 rounded-xl text-rose-300 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Customer & Document Info Header */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-slate-950/60 p-4 rounded-xl border border-slate-800">
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
            {isInvoiceMode ? 'Estimate / Ref No' : 'Estimate No'}
          </label>
          <input
            type="text"
            value={estimateNumber}
            onChange={(e) => setEstimateNumber(e.target.value)}
            className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-amber-300 font-bold text-sm focus:outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
            Date
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
            Customer Name <span className="text-rose-400">*</span>
          </label>
          <input
            type="text"
            placeholder="e.g. Arun Sports / Madurai Team"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
            Mobile Number <span className="text-rose-400">*</span>
          </label>
          <input
            type="tel"
            placeholder="e.g. 9842114422"
            value={mobileNumber}
            onChange={(e) => setMobileNumber(e.target.value)}
            className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Manual Product Input Table */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
            <Calculator className="w-4 h-4 text-blue-400" />
            Product Items (Manual Entry)
          </h3>
          <span className="text-xs text-amber-400 font-medium">
            * Amount & Balance calculate automatically in real-time as you enter items
          </span>
        </div>

        <div className="overflow-x-auto border border-slate-800 rounded-xl">
          <table className="w-full text-left text-sm text-slate-200">
            <thead className="bg-slate-950 text-xs font-bold uppercase text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-3 px-3 w-12 text-center">S.No</th>
                <th className="py-3 px-3">Product Name</th>
                <th className="py-3 px-3 w-28 text-center">Qty</th>
                <th className="py-3 px-3 w-36 text-right">Rate (₹)</th>
                <th className="py-3 px-3 w-36 text-right">Amount (₹)</th>
                <th className="py-3 px-3 w-16 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 bg-slate-900/50">
              {items.map((item, idx) => (
                <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-2.5 px-3 text-center text-xs font-bold text-slate-400">
                    {idx + 1}
                  </td>
                  <td className="py-2.5 px-3">
                    <input
                      type="text"
                      placeholder="Enter product name (e.g. Cricket Bat, Jersey...)"
                      value={item.productName}
                      onChange={(e) => handleItemChange(item.id, 'productName', e.target.value)}
                      className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
                    />
                  </td>
                  <td className="py-2.5 px-3">
                    <input
                      type="number"
                      min="1"
                      placeholder="1"
                      value={item.quantity === 0 ? '' : item.quantity}
                      onChange={(e) => handleItemChange(item.id, 'quantity', e.target.value)}
                      onFocus={(e) => e.target.select()}
                      className="w-full px-2 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white text-sm text-center focus:outline-none focus:border-blue-500 font-bold"
                    />
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="relative">
                      <span className="absolute left-2.5 top-1.5 text-xs text-slate-500 font-bold">₹</span>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        placeholder="0.00"
                        value={item.rate === 0 ? '' : item.rate}
                        onChange={(e) => handleItemChange(item.id, 'rate', e.target.value)}
                        onFocus={(e) => e.target.select()}
                        className="w-full pl-6 pr-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-amber-300 font-bold text-sm text-right focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-right font-black text-amber-300 text-base">
                    ₹{item.amount.toLocaleString('en-IN')}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <button
                      type="button"
                      onClick={() => handleDeleteRow(item.id)}
                      className="p-1.5 bg-rose-500/10 hover:bg-rose-500/30 text-rose-400 rounded-lg transition-colors cursor-pointer"
                      title="Delete Product Row"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Add Product Button */}
        <div>
          <button
            type="button"
            onClick={() => handleAddRow('', 0)}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            + Add Product Row
          </button>
        </div>
      </div>

      {/* Bottom Payment Options, Balance Tracking, and Action Controls */}
      <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 space-y-5">
        <div className="flex flex-col lg:flex-row gap-6 items-start justify-between">
          {/* Left / Center: Payment Options & Received Input */}
          <div className="w-full lg:w-3/5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-amber-400" />
                Payment Options & Method
              </span>
              <span className="text-[11px] text-slate-400 font-medium">
                {isInvoiceMode ? 'Direct Formal Invoice Active' : 'Optional Advance / Payment Record'}
              </span>
            </div>

            {/* Payment Method Selector Pills */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { label: 'UPI / GPay / PhonePe', value: 'UPI / GPay / PhonePe' as PaymentMethod, icon: Smartphone },
                { label: 'Cash', value: 'Cash' as PaymentMethod, icon: Banknote },
                { label: 'Card', value: 'Card' as PaymentMethod, icon: CreditCard },
                { label: 'Bank Transfer', value: 'Bank Transfer' as PaymentMethod, icon: Landmark },
              ].map((m) => {
                const IconComponent = m.icon;
                const active = paymentMethod === m.value;
                return (
                  <button
                    key={m.value}
                    type="button"
                    onClick={() => {
                      setPaymentMethod(m.value);
                      if (m.value === 'Cash') {
                        setTransactionId('');
                      }
                    }}
                    className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-md shadow-amber-950/40'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                    }`}
                  >
                    <IconComponent className={`w-4 h-4 mb-1 ${active ? 'text-amber-400' : 'text-slate-500'}`} />
                    <span className="text-center">{m.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Conditional Transaction ID / Reference Number Collection for Digital Payments */}
            {paymentMethod !== 'Cash' && (
              <div className="bg-slate-900/90 border border-blue-500/30 p-3 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fadeIn">
                <div className="flex-1 space-y-1">
                  <label className="block text-xs font-semibold text-blue-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Receipt className="w-3.5 h-3.5 text-blue-400" />
                    Transaction / UTR / Reference ID
                    <span className="text-[10px] text-slate-400 font-normal lowercase">(UPI/Card/Bank Ref)</span>
                  </label>
                  <input
                    type="text"
                    placeholder={
                      paymentMethod === 'UPI / GPay / PhonePe'
                        ? 'e.g. UPI Ref / 12-digit UTR (e.g. 423589123456)'
                        : paymentMethod === 'Card'
                        ? 'e.g. Card Auth Code / Last 4 Digits / Ref No'
                        : 'e.g. IMPS / NEFT / Bank Ref Number'
                    }
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-950 border border-blue-500/40 rounded-lg text-blue-200 font-mono text-xs focus:outline-none focus:border-blue-400 placeholder:text-slate-600"
                  />
                </div>
                {transactionId && (
                  <div className="sm:pt-4">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded-lg">
                      <CheckCircle2 className="w-3 h-3" />
                      Recorded
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Received Amount Input with Quick Buttons */}
            <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex-1 space-y-1">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Received / Paid Amount (₹)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-sm text-slate-400 font-bold">₹</span>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    placeholder="0.00"
                    value={receivedAmount === 0 ? '' : receivedAmount}
                    onChange={(e) => setReceivedAmount(e.target.value)}
                    onFocus={(e) => e.target.select()}
                    className="w-full pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-emerald-400 font-black text-base focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 sm:pt-4">
                <button
                  type="button"
                  onClick={handleSetFullPayment}
                  className="px-3 py-1.5 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                >
                  Full Paid (₹{totalAmount.toLocaleString('en-IN')})
                </button>
                <button
                  type="button"
                  onClick={handleSetZeroPayment}
                  className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-400 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                >
                  Clear ₹0
                </button>
              </div>
            </div>
          </div>

          {/* Right: Live Automatic Balance Tracking Card */}
          <div className="w-full lg:w-2/5 bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3 shadow-inner">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Financial Breakdown
              </span>
              <span
                className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase border ${
                  paymentStatus === 'Paid'
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : paymentStatus === 'Partial'
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                }`}
              >
                {paymentStatus === 'Paid' ? 'Full Paid' : paymentStatus === 'Partial' ? 'Partial Paid' : 'Pending Payment'}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between text-slate-400">
                <span>Total Amount:</span>
                <span className="font-bold text-white text-sm">
                  ₹{totalAmount.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex items-center justify-between text-emerald-400">
                <span>Received Amount:</span>
                <span className="font-bold text-sm">
                  ₹{parsedReceived.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="border-t border-slate-800 pt-2 flex items-center justify-between">
                <span className="font-bold uppercase tracking-wider text-slate-300">
                  Balance / Due Amount:
                </span>
                <span
                  className={`text-lg font-black ${
                    balanceAmount === 0
                      ? 'text-emerald-400'
                      : 'text-amber-300'
                  }`}
                >
                  ₹{balanceAmount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Right Merged Action Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-800">
          <div className="text-xs text-slate-400">
            {isInvoiceMode ? (
              <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                <Receipt className="w-3.5 h-3.5" />
                Will save formal invoice with payment record and open Share/Print view.
              </span>
            ) : (
              <span className="text-slate-400">
                Estimate with live calculations ready for sharing & printing.
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={handleSaveOnly}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl border border-slate-700 transition-colors cursor-pointer"
            >
              <Save className="w-3.5 h-3.5 inline mr-1.5 text-slate-400" />
              Save Only
            </button>

            {/* Single merged action button: Save & Share / Print */}
            <button
              type="button"
              onClick={handleSaveAndShare}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-6 py-2.5 bg-gradient-to-r from-emerald-600 via-teal-600 to-blue-600 hover:from-emerald-500 hover:to-blue-500 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-xl shadow-emerald-950/50 hover:shadow-emerald-900/60 transition-all cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <Save className="w-4 h-4" />
              <span>Save & Share / Print {isInvoiceMode ? 'Invoice' : 'Estimate'}</span>
              <Share2 className="w-4 h-4 text-amber-300 ml-1" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

