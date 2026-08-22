import jsPDF from 'jspdf';
import { Estimate, Bill, ShopInfo } from '../types';
import { generateSingleBillPDFDoc, generateSingleEstimatePDFDoc } from './pdfExport';

/**
 * Utility to share a PDF document via WhatsApp.
 * 
 * Mechanism:
 * 1. Generates the exact PDF blob.
 * 2. On supported devices (Mobile / modern browsers with navigator.canShare), invokes the Web Share API
 *    with the actual PDF File attachment so the user can select WhatsApp and send the PDF document directly!
 * 3. On desktop browsers where direct file injection into web.whatsapp.com is restricted by browser security:
 *    - Automatically triggers the PDF download to the user's Downloads folder.
 *    - Opens WhatsApp chat directly to the customer's mobile number.
 *    - Shows an intuitive guidance message telling the user that the PDF is ready in downloads to drag & send.
 */

export const shareBillPDFViaWhatsApp = async (
  bill: Bill,
  shopInfo: ShopInfo
): Promise<{ success: boolean; method: 'web-share' | 'download-and-chat' }> => {
  const { doc, filename } = generateSingleBillPDFDoc(bill, shopInfo);
  const pdfBlob = doc.output('blob');
  const cleanPhone = (bill.mobileNumber || '').replace(/\D/g, '');
  const phoneWithCountry = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;

  // Try Native Web Share API first (supported on Android Chrome, iOS Safari, macOS Safari)
  const pdfFile = new File([pdfBlob], filename, { type: 'application/pdf' });
  if (
    navigator.canShare &&
    navigator.canShare({ files: [pdfFile] }) &&
    navigator.share
  ) {
    try {
      await navigator.share({
        files: [pdfFile],
        title: `${shopInfo.name || 'DREAM SPORTS'} - Invoice ${bill.billNumber}`,
      });
      return { success: true, method: 'web-share' };
    } catch (err: any) {
      if (err.name === 'AbortError') {
        return { success: false, method: 'web-share' };
      }
      // Fallback to download + open WhatsApp
    }
  }

  // Desktop / Fallback flow: Download PDF + open WhatsApp chat
  doc.save(filename);
  if (phoneWithCountry) {
    const whatsappUrl = `https://api.whatsapp.com/send?phone=${phoneWithCountry}`;
    window.open(whatsappUrl, '_blank');
  }

  return { success: true, method: 'download-and-chat' };
};

export const shareEstimatePDFViaWhatsApp = async (
  estimate: Estimate,
  shopInfo: ShopInfo
): Promise<{ success: boolean; method: 'web-share' | 'download-and-chat' }> => {
  const { doc, filename } = generateSingleEstimatePDFDoc(estimate, shopInfo);
  const pdfBlob = doc.output('blob');
  const cleanPhone = (estimate.mobileNumber || '').replace(/\D/g, '');
  const phoneWithCountry = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;

  // Try Native Web Share API first
  const pdfFile = new File([pdfBlob], filename, { type: 'application/pdf' });
  if (
    navigator.canShare &&
    navigator.canShare({ files: [pdfFile] }) &&
    navigator.share
  ) {
    try {
      await navigator.share({
        files: [pdfFile],
        title: `${shopInfo.name || 'DREAM SPORTS'} - Estimate ${estimate.estimateNumber}`,
      });
      return { success: true, method: 'web-share' };
    } catch (err: any) {
      if (err.name === 'AbortError') {
        return { success: false, method: 'web-share' };
      }
      // Fallback to download + open WhatsApp
    }
  }

  // Desktop / Fallback flow: Download PDF + open WhatsApp chat
  doc.save(filename);
  if (phoneWithCountry) {
    const whatsappUrl = `https://api.whatsapp.com/send?phone=${phoneWithCountry}`;
    window.open(whatsappUrl, '_blank');
  }

  return { success: true, method: 'download-and-chat' };
};
