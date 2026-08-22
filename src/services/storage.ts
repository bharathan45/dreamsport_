import { Estimate, Bill, ShopInfo } from '../types';
import { INITIAL_ESTIMATES, INITIAL_BILLS, DEFAULT_SHOP_INFO } from '../data/initialData';

const ESTIMATES_KEY = 'dream_sports_estimates_v1';
const BILLS_KEY = 'dream_sports_bills_v1';
const SHOP_INFO_KEY = 'dream_sports_shop_info_v1';

export const getEstimates = (): Estimate[] => {
  try {
    const data = localStorage.getItem(ESTIMATES_KEY);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error('Error reading estimates from localStorage', e);
  }
  localStorage.setItem(ESTIMATES_KEY, JSON.stringify(INITIAL_ESTIMATES));
  return INITIAL_ESTIMATES;
};

export const saveEstimates = (estimates: Estimate[]): void => {
  try {
    localStorage.setItem(ESTIMATES_KEY, JSON.stringify(estimates));
  } catch (e) {
    console.error('Error saving estimates to localStorage', e);
  }
};

export const getBills = (): Bill[] => {
  try {
    const data = localStorage.getItem(BILLS_KEY);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error('Error reading bills from localStorage', e);
  }
  localStorage.setItem(BILLS_KEY, JSON.stringify(INITIAL_BILLS));
  return INITIAL_BILLS;
};

export const saveBills = (bills: Bill[]): void => {
  try {
    localStorage.setItem(BILLS_KEY, JSON.stringify(bills));
  } catch (e) {
    console.error('Error saving bills to localStorage', e);
  }
};

export const getShopInfo = (): ShopInfo => {
  try {
    const data = localStorage.getItem(SHOP_INFO_KEY);
    if (data) {
      const parsed = JSON.parse(data);
      return { ...DEFAULT_SHOP_INFO, ...parsed };
    }
  } catch (e) {
    console.error('Error reading shop info', e);
  }
  localStorage.setItem(SHOP_INFO_KEY, JSON.stringify(DEFAULT_SHOP_INFO));
  return DEFAULT_SHOP_INFO;
};

export const saveShopInfo = (shopInfo: ShopInfo): void => {
  try {
    localStorage.setItem(SHOP_INFO_KEY, JSON.stringify(shopInfo));
  } catch (e) {
    console.error('Error saving shop info to localStorage', e);
  }
};

export const resetToDefaults = (): { estimates: Estimate[]; bills: Bill[] } => {
  localStorage.setItem(ESTIMATES_KEY, JSON.stringify(INITIAL_ESTIMATES));
  localStorage.setItem(BILLS_KEY, JSON.stringify(INITIAL_BILLS));
  localStorage.setItem(SHOP_INFO_KEY, JSON.stringify(DEFAULT_SHOP_INFO));
  return { estimates: INITIAL_ESTIMATES, bills: INITIAL_BILLS };
};

export const generateNextEstimateNumber = (estimates: Estimate[]): string => {
  if (!estimates || estimates.length === 0) return 'EST001';
  let maxNum = 0;
  estimates.forEach((est) => {
    const match = est.estimateNumber.match(/\d+/);
    if (match) {
      const num = parseInt(match[0], 10);
      if (num > maxNum) maxNum = num;
    }
  });
  const nextNum = maxNum + 1;
  return `EST${String(nextNum).padStart(3, '0')}`;
};

export const generateNextBillNumber = (bills: Bill[]): string => {
  if (!bills || bills.length === 0) return 'BILL001';
  let maxNum = 0;
  bills.forEach((bill) => {
    const match = bill.billNumber.match(/\d+/);
    if (match) {
      const num = parseInt(match[0], 10);
      if (num > maxNum) maxNum = num;
    }
  });
  const nextNum = maxNum + 1;
  return `BILL${String(nextNum).padStart(3, '0')}`;
};
