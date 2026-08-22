export type EstimateStatus = 'Pending' | 'Approved' | 'Partial';
export type PaymentStatus = 'Paid' | 'Partial' | 'Pending';
export type PaymentMethod = 'Cash' | 'UPI / GPay / PhonePe' | 'Card' | 'Bank Transfer';

export interface EstimateItem {
  id: string;
  productName: string;
  quantity: number;
  rate: number;
  amount: number;
}

export interface Estimate {
  id: string; // e.g. "EST001"
  estimateNumber: string;
  date: string; // "YYYY-MM-DD" or "DD-MM-YYYY"
  customerName: string;
  mobileNumber: string;
  items: EstimateItem[];
  totalAmount: number;
  status: EstimateStatus;
  notes?: string;
  createdAt: string;
  // Direct formal invoice / payment tracking fields
  isInvoice?: boolean;
  billNumber?: string;
  receivedAmount?: number;
  remainingAmount?: number;
  paymentStatus?: PaymentStatus;
  paymentMethod?: PaymentMethod;
  transactionId?: string;
}

export interface Bill {
  id: string; // e.g. "BILL001"
  billNumber: string;
  estimateId: string;
  estimateNumber: string;
  date: string;
  customerName: string;
  mobileNumber: string;
  items: EstimateItem[];
  totalAmount: number;
  receivedAmount: number;
  remainingAmount: number;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethod;
  transactionId?: string;
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  billId: string;
  billNumber: string;
  customerName: string;
  date: string;
  amountPaid: number;
  paymentMethod: string;
}

export interface ShopInfo {
  name: string;
  tagline: string;
  systemTitle: string;
  address: string;
  phone: string;
  email: string;
  instagram: string;
  logoBase64?: string;
  signatoryName?: string;
  signatureBase64?: string;
  gstin?: string;
  upiId?: string;
  bankDetails?: string;
}

export type ActivePage =
  | 'dashboard'
  | 'create-estimate'
  | 'estimate-preview'
  | 'estimate-list'
  | 'generate-bill'
  | 'bill-history'
  | 'reports'
  | 'excel-data'
  | 'settings';
