import { ShopInfo, Estimate, Bill } from '../types';

export const DEFAULT_SHOP_INFO: ShopInfo = {
  name: 'DREAM SPORTS',
  tagline: 'DREAM IT..! BELIEVE IT..! ACHIEVE IT..!',
  systemTitle: 'Estimate Bill Processing System (Admin Only)',
  address: '259/1. MAIN BAZAR, OPP.GOAT MARKET, ETTAYAPURAM, TUTICORIN (DISTRICT) - 628902.',
  phone: '82201 16428 / 90436 36428',
  email: 'dreamsportstn69@gmail.com',
  instagram: 'dreamsports_tn69',
};

export const INITIAL_ESTIMATES: Estimate[] = [
  {
    id: 'EST001',
    estimateNumber: 'EST001',
    date: '2026-08-10',
    customerName: 'Ravi Sports',
    mobileNumber: '9842100112',
    items: [
      { id: '1', productName: 'Badminton Racket (Puma)', quantity: 2, rate: 500, amount: 1000 },
      { id: '2', productName: 'Shuttlecock Box', quantity: 1, rate: 250, amount: 250 },
    ],
    totalAmount: 1250,
    status: 'Pending',
    createdAt: '2026-08-10T09:30:00Z',
  },
  {
    id: 'EST002',
    estimateNumber: 'EST002',
    date: '2026-08-10',
    customerName: 'Kumar Store',
    mobileNumber: '9842188221',
    items: [
      { id: '1', productName: 'Cricket Leather Ball', quantity: 6, rate: 250, amount: 1500 },
      { id: '2', productName: 'Batting Gloves', quantity: 1, rate: 900, amount: 900 },
    ],
    totalAmount: 2400,
    status: 'Approved',
    createdAt: '2026-08-10T11:15:00Z',
  },
  {
    id: 'EST003',
    estimateNumber: 'EST003',
    date: '2026-08-10',
    customerName: 'Priya',
    mobileNumber: '9842199334',
    items: [
      { id: '1', productName: 'Volleyball', quantity: 1, rate: 650, amount: 650 },
      { id: '2', productName: 'Sports Knee Pad', quantity: 1, rate: 300, amount: 300 },
    ],
    totalAmount: 950,
    status: 'Pending',
    createdAt: '2026-08-10T14:20:00Z',
  },
  {
    id: 'EST004',
    estimateNumber: 'EST004',
    date: '2026-08-11',
    customerName: 'Arun Sports',
    mobileNumber: '9842114422',
    items: [
      { id: '1', productName: 'Jersey (Team)', quantity: 10, rate: 450, amount: 4500 },
      { id: '2', productName: 'Football', quantity: 2, rate: 800, amount: 1600 },
      { id: '3', productName: 'Cricket Bat', quantity: 1, rate: 1200, amount: 1200 },
    ],
    totalAmount: 7300,
    status: 'Approved',
    createdAt: '2026-08-11T10:00:00Z',
  },
];

export const INITIAL_BILLS: Bill[] = [
  {
    id: 'BILL001',
    billNumber: 'BILL001',
    estimateId: 'EST002',
    estimateNumber: 'EST002',
    date: '2026-08-10',
    customerName: 'Kumar Store',
    mobileNumber: '9842188221',
    items: [
      { id: '1', productName: 'Cricket Leather Ball', quantity: 6, rate: 250, amount: 1500 },
      { id: '2', productName: 'Batting Gloves', quantity: 1, rate: 900, amount: 900 },
    ],
    totalAmount: 2400,
    receivedAmount: 2400,
    remainingAmount: 0,
    paymentStatus: 'Paid',
    paymentMethod: 'UPI / GPay / PhonePe',
    createdAt: '2026-08-10T12:00:00Z',
  },
  {
    id: 'BILL002',
    billNumber: 'BILL002',
    estimateId: 'EST004',
    estimateNumber: 'EST004',
    date: '2026-08-11',
    customerName: 'Arun Sports',
    mobileNumber: '9842114422',
    items: [
      { id: '1', productName: 'Jersey (Team)', quantity: 10, rate: 450, amount: 4500 },
      { id: '2', productName: 'Football', quantity: 2, rate: 800, amount: 1600 },
    ],
    totalAmount: 6100,
    receivedAmount: 5000,
    remainingAmount: 1100,
    paymentStatus: 'Partial',
    paymentMethod: 'Cash',
    createdAt: '2026-08-11T11:30:00Z',
  },
];
