import * as XLSX from 'xlsx';
import { Estimate, Bill } from '../types';

export const exportEstimatesToExcel = (estimates: Estimate[], filename = 'Estimates.xlsx') => {
  const data = estimates.map((e, idx) => ({
    'S.No': idx + 1,
    'Estimate No': e.estimateNumber,
    'Date': e.date,
    'Customer Name': e.customerName,
    'Mobile Number': e.mobileNumber,
    'Total Items': e.items.length,
    'Total Amount (₹)': e.totalAmount,
    'Status': e.status,
    'Created At': e.createdAt,
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Estimates');
  XLSX.writeFile(workbook, filename);
};

export const exportEstimateItemsToExcel = (estimates: Estimate[], filename = 'Estimate_Items.xlsx') => {
  const itemsData: any[] = [];
  let index = 1;

  estimates.forEach((e) => {
    e.items.forEach((item) => {
      itemsData.push({
        'S.No': index++,
        'Estimate No': e.estimateNumber,
        'Date': e.date,
        'Customer Name': e.customerName,
        'Product Name': item.productName,
        'Quantity': item.quantity,
        'Rate (₹)': item.rate,
        'Amount (₹)': item.amount,
      });
    });
  });

  const worksheet = XLSX.utils.json_to_sheet(itemsData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Estimate_Items');
  XLSX.writeFile(workbook, filename);
};

export const exportBillsToExcel = (bills: Bill[], filename = 'Bills.xlsx') => {
  const data = bills.map((b, idx) => ({
    'S.No': idx + 1,
    'Bill No': b.billNumber,
    'Estimate Ref': b.estimateNumber,
    'Date': b.date,
    'Customer Name': b.customerName,
    'Mobile Number': b.mobileNumber,
    'Total Amount (₹)': b.totalAmount,
    'Received Amount (₹)': b.receivedAmount,
    'Remaining Amount (₹)': b.remainingAmount,
    'Payment Status': b.paymentStatus,
    'Payment Method': b.paymentMethod || 'Cash',
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Bills');
  XLSX.writeFile(workbook, filename);
};

export const exportCustomersToExcel = (estimates: Estimate[], bills: Bill[], filename = 'Customers.xlsx') => {
  const customerMap = new Map<string, { name: string; mobile: string; estimatesCount: number; billsCount: number; totalSpent: number }>();

  estimates.forEach((e) => {
    const key = `${e.customerName.toLowerCase().trim()}_${e.mobileNumber}`;
    if (!customerMap.has(key)) {
      customerMap.set(key, {
        name: e.customerName,
        mobile: e.mobileNumber,
        estimatesCount: 1,
        billsCount: 0,
        totalSpent: 0,
      });
    } else {
      const existing = customerMap.get(key)!;
      existing.estimatesCount += 1;
    }
  });

  bills.forEach((b) => {
    const key = `${b.customerName.toLowerCase().trim()}_${b.mobileNumber}`;
    if (!customerMap.has(key)) {
      customerMap.set(key, {
        name: b.customerName,
        mobile: b.mobileNumber,
        estimatesCount: 0,
        billsCount: 1,
        totalSpent: b.totalAmount,
      });
    } else {
      const existing = customerMap.get(key)!;
      existing.billsCount += 1;
      existing.totalSpent += b.totalAmount;
    }
  });

  const customerList = Array.from(customerMap.values()).map((c, idx) => ({
    'S.No': idx + 1,
    'Customer Name': c.name,
    'Mobile Number': c.mobile,
    'Total Estimates': c.estimatesCount,
    'Total Bills': c.billsCount,
    'Total Spent (₹)': c.totalSpent,
  }));

  const worksheet = XLSX.utils.json_to_sheet(customerList);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Customers');
  XLSX.writeFile(workbook, filename);
};

export const exportAllDataToExcel = (estimates: Estimate[], bills: Bill[], filename = 'DREAM_SPORTS_Complete_Database.xlsx') => {
  const workbook = XLSX.utils.book_new();

  // 1. Estimates sheet
  const estData = estimates.map((e, idx) => ({
    'S.No': idx + 1,
    'Estimate No': e.estimateNumber,
    'Date': e.date,
    'Customer Name': e.customerName,
    'Mobile Number': e.mobileNumber,
    'Total Amount (₹)': e.totalAmount,
    'Status': e.status,
  }));
  const estSheet = XLSX.utils.json_to_sheet(estData);
  XLSX.utils.book_append_sheet(workbook, estSheet, 'Estimates');

  // 2. Estimate Items sheet
  const itemsData: any[] = [];
  let itemIdx = 1;
  estimates.forEach((e) => {
    e.items.forEach((item) => {
      itemsData.push({
        'S.No': itemIdx++,
        'Estimate No': e.estimateNumber,
        'Customer': e.customerName,
        'Product Name': item.productName,
        'Qty': item.quantity,
        'Rate (₹)': item.rate,
        'Amount (₹)': item.amount,
      });
    });
  });
  const itemsSheet = XLSX.utils.json_to_sheet(itemsData);
  XLSX.utils.book_append_sheet(workbook, itemsSheet, 'Estimate_Items');

  // 3. Bills Sheet
  const billData = bills.map((b, idx) => ({
    'S.No': idx + 1,
    'Bill No': b.billNumber,
    'Estimate Ref': b.estimateNumber,
    'Date': b.date,
    'Customer Name': b.customerName,
    'Total Amount (₹)': b.totalAmount,
    'Received Amount (₹)': b.receivedAmount,
    'Remaining Amount (₹)': b.remainingAmount,
    'Payment Status': b.paymentStatus,
  }));
  const billSheet = XLSX.utils.json_to_sheet(billData);
  XLSX.utils.book_append_sheet(workbook, billSheet, 'Bills');

  XLSX.writeFile(workbook, filename);
};
