import React, { useState, useEffect } from 'react';
import {
  Estimate,
  Bill,
  ShopInfo,
  ActivePage,
  EstimateStatus,
  PaymentStatus,
} from './types';
import {
  getEstimates,
  saveEstimates,
  getBills,
  saveBills,
  getShopInfo,
  generateNextBillNumber,
} from './services/storage';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { AdminLogin } from './components/AdminLogin';
import { Dashboard } from './components/Dashboard';
import { CreateEstimate } from './components/CreateEstimate';
import { EstimatePreview } from './components/EstimatePreview';
import { EstimateList } from './components/EstimateList';
import { BillProcessing } from './components/BillProcessing';
import { BillHistory } from './components/BillHistory';
import { Reports } from './components/Reports';
import { ExcelManager } from './components/ExcelManager';
import { Settings } from './components/Settings';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [shopInfo, setShopInfo] = useState<ShopInfo>(getShopInfo());
  const [estimates, setEstimates] = useState<Estimate[]>([]);
  const [bills, setBills] = useState<Bill[]>([]);
  const [activePage, setActivePage] = useState<ActivePage>('dashboard');

  const [editingEstimate, setEditingEstimate] = useState<Estimate | null>(null);
  const [previewingEstimate, setPreviewingEstimate] = useState<Estimate | null>(null);
  const [selectedForBillEstimate, setSelectedForBillEstimate] = useState<Estimate | null>(null);

  // Load initial data
  useEffect(() => {
    const loadedEstimates = getEstimates();
    const loadedBills = getBills();
    const loadedShopInfo = getShopInfo();

    setEstimates(loadedEstimates);
    setBills(loadedBills);
    setShopInfo(loadedShopInfo);
  }, []);

  // Save / Modify Estimate helper - seamlessly synchronizes with Bill History
  const handleSaveEstimate = (updatedEst: Estimate) => {
    const exists = estimates.some((e) => e.id === updatedEst.id);
    let newEstimates: Estimate[];

    if (exists) {
      newEstimates = estimates.map((e) => (e.id === updatedEst.id ? updatedEst : e));
    } else {
      newEstimates = [updatedEst, ...estimates];
    }

    setEstimates(newEstimates);
    saveEstimates(newEstimates);

    // Simultaneously synchronize any existing corresponding bill in Bill History
    const matchingBillIndex = bills.findIndex(
      (b) =>
        b.estimateId === updatedEst.id ||
        b.estimateNumber === updatedEst.estimateNumber ||
        (updatedEst.billNumber && b.billNumber === updatedEst.billNumber)
    );

    if (matchingBillIndex !== -1) {
      const existingBill = bills[matchingBillIndex];
      const total = updatedEst.totalAmount;
      const received =
        updatedEst.receivedAmount !== undefined
          ? updatedEst.receivedAmount
          : updatedEst.status === 'Approved'
          ? total
          : existingBill.receivedAmount;
      const remaining = Math.max(0, total - received);
      let pStatus: PaymentStatus = existingBill.paymentStatus;

      if (updatedEst.paymentStatus) {
        pStatus = updatedEst.paymentStatus;
      } else if (updatedEst.status === 'Approved' || (received >= total && total > 0)) {
        pStatus = 'Paid';
      } else if (updatedEst.status === 'Partial' || received > 0) {
        pStatus = 'Partial';
      } else {
        pStatus = 'Pending';
      }

      const updatedBill: Bill = {
        ...existingBill,
        customerName: updatedEst.customerName,
        mobileNumber: updatedEst.mobileNumber,
        date: updatedEst.date || existingBill.date,
        items: updatedEst.items,
        totalAmount: total,
        receivedAmount: received,
        remainingAmount: remaining,
        paymentStatus: pStatus,
        paymentMethod: updatedEst.paymentMethod || existingBill.paymentMethod,
      };

      const updatedBills = [...bills];
      updatedBills[matchingBillIndex] = updatedBill;
      setBills(updatedBills);
      saveBills(updatedBills);
    }

    setEditingEstimate(null);
  };

  // Delete Estimate & synchronize
  const handleDeleteEstimate = (id: string) => {
    const updated = estimates.filter((e) => e.id !== id);
    setEstimates(updated);
    saveEstimates(updated);
  };

  // Update Estimate Status in real-time and synchronize immediately with Bill History
  const handleStatusChange = (id: string, newStatus: EstimateStatus) => {
    const targetEst = estimates.find((e) => e.id === id);
    if (!targetEst) return;

    // Calculate corresponding payment values based on new status
    let newPaymentStatus: PaymentStatus = 'Pending';
    let newReceived = targetEst.receivedAmount !== undefined ? targetEst.receivedAmount : 0;
    const total = targetEst.totalAmount;

    if (newStatus === 'Approved') {
      newPaymentStatus = 'Paid';
      newReceived = total;
    } else if (newStatus === 'Partial') {
      newPaymentStatus = 'Partial';
      newReceived = targetEst.receivedAmount && targetEst.receivedAmount > 0 && targetEst.receivedAmount < total
        ? targetEst.receivedAmount
        : Math.round(total / 2);
    } else {
      newPaymentStatus = 'Pending';
      newReceived = 0;
    }

    const newRemaining = Math.max(0, total - newReceived);

    const updatedEstimates = estimates.map((e) =>
      e.id === id
        ? {
            ...e,
            status: newStatus,
            paymentStatus: newPaymentStatus,
            receivedAmount: newReceived,
            remainingAmount: newRemaining,
          }
        : e
    );

    setEstimates(updatedEstimates);
    saveEstimates(updatedEstimates);

    // Simultaneously update or create matching bill in Bill History
    const existingBillIndex = bills.findIndex(
      (b) => b.estimateId === id || b.estimateNumber === targetEst.estimateNumber
    );

    if (existingBillIndex !== -1) {
      const existingBill = bills[existingBillIndex];
      const updatedBill: Bill = {
        ...existingBill,
        customerName: targetEst.customerName,
        mobileNumber: targetEst.mobileNumber,
        date: targetEst.date || existingBill.date,
        items: targetEst.items,
        totalAmount: total,
        receivedAmount: newReceived,
        remainingAmount: newRemaining,
        paymentStatus: newPaymentStatus,
      };

      const updatedBills = [...bills];
      updatedBills[existingBillIndex] = updatedBill;
      setBills(updatedBills);
      saveBills(updatedBills);
    } else if (newStatus === 'Approved') {
      // Auto-create bill in bill history when marked Approved
      const newBillNumber = targetEst.billNumber || generateNextBillNumber(bills);
      const newBill: Bill = {
        id: `BILL_${Date.now()}`,
        billNumber: newBillNumber,
        estimateId: targetEst.id,
        estimateNumber: targetEst.estimateNumber,
        date: targetEst.date || new Date().toISOString().split('T')[0],
        customerName: targetEst.customerName,
        mobileNumber: targetEst.mobileNumber,
        items: targetEst.items,
        totalAmount: targetEst.totalAmount,
        receivedAmount: newReceived,
        remainingAmount: newRemaining,
        paymentStatus: newPaymentStatus,
        paymentMethod: targetEst.paymentMethod || 'UPI / GPay / PhonePe',
        createdAt: new Date().toISOString(),
      };
      const updatedBills = [newBill, ...bills];
      setBills(updatedBills);
      saveBills(updatedBills);
    }
  };

  // Edit Estimate action
  const handleEditEstimate = (est: Estimate) => {
    setEditingEstimate(est);
    setActivePage('create-estimate');
  };

  // Preview Estimate action
  const handlePreviewEstimate = (est: Estimate) => {
    setPreviewingEstimate(est);
    setActivePage('estimate-preview');
  };

  // Generate Bill from Estimate shortcut
  const handleGenerateBillFromEstimate = (est: Estimate) => {
    setSelectedForBillEstimate(est);
    setActivePage('generate-bill');
  };

  // Save Estimate directly as Bill and navigate straight to Bill History
  const handleSaveEstimateToBillHistory = (est: Estimate) => {
    // Check if a bill already exists for this estimate
    const existingBill = bills.find(
      (b) => b.estimateId === est.id || (est.billNumber && b.billNumber === est.billNumber)
    );

    if (existingBill) {
      setActivePage('bill-history');
      return;
    }

    const newBillNumber = est.billNumber || generateNextBillNumber(bills);
    const received = est.receivedAmount !== undefined ? est.receivedAmount : est.totalAmount;
    const remaining = Math.max(0, est.totalAmount - received);
    const pStatus: PaymentStatus =
      est.paymentStatus || (received >= est.totalAmount && est.totalAmount > 0 ? 'Paid' : received > 0 ? 'Partial' : 'Pending');

    const newBill: Bill = {
      id: `BILL_${Date.now()}`,
      billNumber: newBillNumber,
      estimateId: est.id,
      estimateNumber: est.estimateNumber,
      date: est.date || new Date().toISOString().split('T')[0],
      customerName: est.customerName,
      mobileNumber: est.mobileNumber,
      items: est.items,
      totalAmount: est.totalAmount,
      receivedAmount: received,
      remainingAmount: remaining,
      paymentStatus: pStatus,
      paymentMethod: est.paymentMethod || 'UPI / GPay / PhonePe',
      createdAt: new Date().toISOString(),
    };

    handleSaveBill(newBill);
    setActivePage('bill-history');
  };

  // Save Generated Bill
  const handleSaveBill = (newBill: Bill) => {
    const exists = bills.some((b) => b.id === newBill.id);
    let newBills: Bill[];

    if (exists) {
      newBills = bills.map((b) => (b.id === newBill.id ? newBill : b));
    } else {
      newBills = [newBill, ...bills];
    }

    setBills(newBills);
    saveBills(newBills);

    // Ensure estimate is marked Approved
    handleStatusChange(newBill.estimateId, 'Approved');
  };

  // Delete Bill
  const handleDeleteBill = (id: string) => {
    const updated = bills.filter((b) => b.id !== id);
    setBills(updated);
    saveBills(updated);
  };

  // Update Bill Payment & synchronize with Estimate
  const handleUpdateBillPayment = (billId: string, newReceivedAmount: number) => {
    const targetBill = bills.find((b) => b.id === billId);
    if (!targetBill) return;

    const total = targetBill.totalAmount;
    const received = Math.max(0, newReceivedAmount);
    const remaining = Math.max(0, total - received);

    let pStatus: PaymentStatus = 'Pending';
    if (received >= total && total > 0) {
      pStatus = 'Paid';
    } else if (received > 0) {
      pStatus = 'Partial';
    }

    const updatedBills = bills.map((b) => {
      if (b.id !== billId) return b;
      return {
        ...b,
        receivedAmount: received,
        remainingAmount: remaining,
        paymentStatus: pStatus,
      };
    });

    setBills(updatedBills);
    saveBills(updatedBills);

    // Synchronize corresponding estimate
    const updatedEstimates = estimates.map((e) => {
      if (e.id === targetBill.estimateId || e.estimateNumber === targetBill.estimateNumber) {
        return {
          ...e,
          receivedAmount: received,
          remainingAmount: remaining,
          paymentStatus: pStatus,
          status: (pStatus === 'Paid' ? 'Approved' : pStatus === 'Partial' ? 'Partial' : e.status) as EstimateStatus,
        };
      }
      return e;
    });

    setEstimates(updatedEstimates);
    saveEstimates(updatedEstimates);
  };

  // Update Bill Payment Status directly
  const handleUpdateBillStatus = (billId: string, newStatus: PaymentStatus) => {
    const targetBill = bills.find((b) => b.id === billId);
    if (!targetBill) return;

    const total = targetBill.totalAmount;
    let newReceived = 0;
    if (newStatus === 'Paid') {
      newReceived = total;
    } else if (newStatus === 'Partial') {
      newReceived = targetBill.receivedAmount > 0 && targetBill.receivedAmount < total
        ? targetBill.receivedAmount
        : Math.round(total / 2);
    } else {
      newReceived = 0;
    }

    handleUpdateBillPayment(billId, newReceived);
  };

  // Navigation router
  const handlePageChange = (page: ActivePage) => {
    if (page === 'create-estimate' && activePage !== 'create-estimate') {
      setEditingEstimate(null); // Clear editing state if creating fresh
    }
    setActivePage(page);
  };

  // If logged out, render Admin Login screen
  if (!isLoggedIn) {
    return <AdminLogin onLoginSuccess={() => setIsLoggedIn(true)} />;
  }

  const approvedEstimates = estimates.filter((e) => e.status === 'Approved');
  const pendingCount = estimates.filter((e) => e.status === 'Pending').length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950">
      {/* Top Header Navigation */}
      <Header
        shopInfo={shopInfo}
        onLogout={() => setIsLoggedIn(false)}
        adminName="DreamSports"
      />

      {/* Main Body with Sidebar + Content */}
      <div className="flex-1 flex flex-col md:flex-row max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 gap-6">
        <Sidebar
          activePage={activePage}
          onPageChange={handlePageChange}
          onLogout={() => setIsLoggedIn(false)}
          pendingCount={pendingCount}
          shopInfo={shopInfo}
        />

        <main className="flex-1 min-w-0">
          {activePage === 'dashboard' && (
            <Dashboard
              estimates={estimates}
              bills={bills}
              onPageChange={handlePageChange}
              onSelectEstimateForPreview={handlePreviewEstimate}
            />
          )}

          {activePage === 'create-estimate' && (
            <CreateEstimate
              estimates={estimates}
              bills={bills}
              editingEstimate={editingEstimate}
              onSaveEstimate={handleSaveEstimate}
              onSaveBill={handleSaveBill}
              onPreviewEstimate={handlePreviewEstimate}
              onPageChange={handlePageChange}
            />
          )}

          {activePage === 'estimate-preview' && previewingEstimate && (
            <EstimatePreview
              estimate={previewingEstimate}
              shopInfo={shopInfo}
              onBack={() => setActivePage('estimate-list')}
              onSave={handleSaveEstimate}
            />
          )}

          {activePage === 'estimate-list' && (
            <EstimateList
              estimates={estimates}
              onPreview={handlePreviewEstimate}
              onEdit={handleEditEstimate}
              onDelete={handleDeleteEstimate}
              onStatusChange={handleStatusChange}
              onGenerateBillFromEstimate={handleGenerateBillFromEstimate}
              onSaveToBillHistory={handleSaveEstimateToBillHistory}
              onPageChange={handlePageChange}
            />
          )}

          {activePage === 'generate-bill' && (
            <BillProcessing
              approvedEstimates={approvedEstimates}
              bills={bills}
              selectedEstimate={selectedForBillEstimate}
              shopInfo={shopInfo}
              onSaveBill={handleSaveBill}
              onBack={() => setActivePage('estimate-list')}
            />
          )}

          {activePage === 'bill-history' && (
            <BillHistory
              bills={bills}
              shopInfo={shopInfo}
              onViewBill={(bill) => {
                const est = estimates.find(
                  (e) => e.id === bill.estimateId || e.estimateNumber === bill.estimateNumber
                );
                if (est) {
                  setSelectedForBillEstimate(est);
                  setActivePage('generate-bill');
                } else {
                  const fallbackEst: Estimate = {
                    id: bill.estimateId || `EST_${bill.id}`,
                    estimateNumber: bill.estimateNumber || 'EST-000',
                    date: bill.date,
                    customerName: bill.customerName,
                    mobileNumber: bill.mobileNumber,
                    items: bill.items,
                    totalAmount: bill.totalAmount,
                    status:
                      bill.paymentStatus === 'Paid'
                        ? 'Approved'
                        : bill.paymentStatus === 'Partial'
                        ? 'Partial'
                        : 'Pending',
                    createdAt: bill.createdAt,
                    billNumber: bill.billNumber,
                    receivedAmount: bill.receivedAmount,
                    remainingAmount: bill.remainingAmount,
                    paymentStatus: bill.paymentStatus,
                    paymentMethod: bill.paymentMethod,
                    transactionId: bill.transactionId,
                  };
                  setSelectedForBillEstimate(fallbackEst);
                  setActivePage('generate-bill');
                }
              }}
              onPageChange={handlePageChange}
            />
          )}

          {activePage === 'reports' && (
            <Reports estimates={estimates} bills={bills} shopInfo={shopInfo} />
          )}

          {activePage === 'excel-data' && (
            <ExcelManager estimates={estimates} bills={bills} shopInfo={shopInfo} />
          )}

          {activePage === 'settings' && (
            <Settings
              shopInfo={shopInfo}
              onUpdateShopInfo={(updated) => setShopInfo(updated)}
            />
          )}
        </main>
      </div>
    </div>
  );
}
