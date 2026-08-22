import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Estimate, Bill, ShopInfo } from '../types';
import { signatureImageBase64 } from '../data/signatureData';
import { dreamSportsLogoBase64 } from '../data/logoData';

/**
 * Generates and downloads a clean, professional PDF for a Single Bill / Tax Invoice.
 */

// Helper to render handwritten blue signature in exported PDF documents
const drawSignatureInPDF = (
  doc: jsPDF,
  centerX: number,
  baseY: number,
  customSignature?: string
) => {
  doc.saveGraphicsState();
  const width = 36;
  const height = 11;
  const x = centerX - width / 2;
  const y = baseY - 8;
  const signatureData =
    customSignature && customSignature.trim() !== ''
      ? customSignature
      : signatureImageBase64;
  try {
    doc.addImage(signatureData, 'PNG', x, y, width, height);
  } catch (err) {
    console.error('Failed to embed signature image in PDF:', err);
  }
  doc.restoreGraphicsState();
};

/**
 * Helper to render the shop logo in PDF documents
 */
const drawLogoInPDF = (
  doc: jsPDF,
  rightX: number,
  topY: number,
  customLogo?: string
) => {
  doc.saveGraphicsState();
  const width = 38;
  const height = 24;
  const x = rightX - width;
  const y = topY;
  const logoData =
    customLogo && customLogo.trim() !== ''
      ? customLogo
      : dreamSportsLogoBase64;

  try {
    doc.addImage(logoData, 'PNG', x, y, width, height);
  } catch (err) {
    console.error('Failed to embed logo image in PDF:', err);
  }

  doc.restoreGraphicsState();
};

export const generateSingleBillPDFDoc = (bill: Bill, shopInfo: ShopInfo): { doc: jsPDF; filename: string } => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();

  // Header Brand Background
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, pageWidth, 32, 'F');

  // Shop Brand Header
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(shopInfo.name || 'DREAM SPORTS', 14, 12);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(251, 191, 36); // amber-400
  doc.text(shopInfo.tagline || 'DREAM IT..! BELIEVE IT..! ACHIEVE IT..!', 14, 18);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(226, 232, 240);
  doc.text(shopInfo.address || '', 14, 24);
  const extraContact = shopInfo.gstin ? ` | GSTIN: ${shopInfo.gstin}` : '';
  doc.text(`Ph: ${shopInfo.phone} | Email: ${shopInfo.email}${extraContact}`, 14, 29);

  // Top Right Logo Emblem Badge
  drawLogoInPDF(doc, pageWidth - 14, 4, shopInfo.logoBase64);

  // Document Title Banner
  doc.setFillColor(241, 245, 249); // slate-100
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(14, 36, pageWidth - 28, 10, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('OFFICIAL TAX INVOICE / BILL', pageWidth / 2, 42.5, { align: 'center' });

  // Bill & Customer Metadata Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, 49, pageWidth - 28, 22, 2, 2, 'FD');

  // Left column: Customer info
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(100, 116, 139);
  doc.text('BILLED TO (CUSTOMER):', 18, 55);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(bill.customerName, 18, 60);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);
  doc.text(`Mobile: ${bill.mobileNumber}`, 18, 65);

  // Right column: Bill Info
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(100, 116, 139);
  doc.text('BILL DETAILS:', pageWidth - 75, 55);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 138); // blue-900
  doc.text(`Bill No: ${bill.billNumber}`, pageWidth - 75, 60);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);
  doc.text(`Date: ${bill.date}  |  Ref: ${bill.estimateNumber}`, pageWidth - 75, 65);

  // Items Table
  const tableData = bill.items.map((item, idx) => [
    idx + 1,
    item.productName,
    item.quantity,
    `Rs. ${item.rate.toLocaleString('en-IN')}`,
    `Rs. ${item.amount.toLocaleString('en-IN')}`,
  ]);

  autoTable(doc, {
    startY: 75,
    head: [['S.NO', 'PRODUCT DESCRIPTION', 'QTY', 'RATE (RS)', 'AMOUNT (RS)']],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9,
      halign: 'center',
    },
    columnStyles: {
      0: { halign: 'center', cellWidth: 15 },
      1: { halign: 'left' },
      2: { halign: 'center', cellWidth: 20 },
      3: { halign: 'right', cellWidth: 32 },
      4: { halign: 'right', cellWidth: 35, fontStyle: 'bold' },
    },
    styles: {
      fontSize: 9,
      cellPadding: 3,
      textColor: [30, 41, 59],
      lineColor: [203, 213, 225],
    },
    margin: { left: 14, right: 14 },
  });

  // Calculate final Y position after table
  const finalY = (doc as any).lastAutoTable.finalY + 6;

  // Financial Breakdown Box
  const summaryBoxWidth = 85;
  const summaryBoxX = pageWidth - 14 - summaryBoxWidth;
  const hasTxn = bill.paymentMethod !== 'Cash' && bill.transactionId;
  const boxHeight = hasTxn ? 40 : 34;

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(summaryBoxX, finalY, summaryBoxWidth, boxHeight, 2, 2, 'FD');

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('Sub Total / Total Amount:', summaryBoxX + 4, finalY + 7);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(`Rs. ${bill.totalAmount.toLocaleString('en-IN')}`, pageWidth - 18, finalY + 7, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Received Amount (${bill.paymentMethod || 'UPI/Cash'}):`, summaryBoxX + 4, finalY + 14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(4, 120, 87); // emerald-700
  doc.text(`Rs. ${bill.receivedAmount.toLocaleString('en-IN')}`, pageWidth - 18, finalY + 14, { align: 'right' });

  let curY = finalY + 21;
  if (hasTxn) {
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text('Txn / Ref ID:', summaryBoxX + 4, curY);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 64, 175); // blue-800
    doc.text(`${bill.transactionId}`, pageWidth - 18, curY, { align: 'right' });
    curY += 7;
  }

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('Balance Due / Remaining:', summaryBoxX + 4, curY);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(bill.remainingAmount > 0 ? 190 : 4, bill.remainingAmount > 0 ? 18 : 120, bill.remainingAmount > 0 ? 60 : 87);
  doc.text(`Rs. ${bill.remainingAmount.toLocaleString('en-IN')}`, pageWidth - 18, curY, { align: 'right' });
  curY += 7;

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('Payment Status:', summaryBoxX + 4, curY);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(bill.paymentStatus === 'Paid' ? 4 : 180, bill.paymentStatus === 'Paid' ? 120 : 83, bill.paymentStatus === 'Paid' ? 87 : 9);
  doc.text(`${bill.paymentStatus.toUpperCase()}`, pageWidth - 18, curY, { align: 'right' });

  // Payment Note on the left
  doc.setFontSize(8);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(100, 116, 139);
  doc.text('Thank You Visit Again...!', 14, finalY + 10);
  doc.text('* Computer generated tax invoice for sports goods.', 14, finalY + 16);
  doc.text('* Keep this invoice for exchange or warranty claims.', 14, finalY + 22);

  // Signatory Box
  const sigY = finalY + 44;
  if (sigY < 275) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    doc.text(`For ${shopInfo.name || 'DREAM SPORTS'}`, pageWidth - 45, sigY, { align: 'center' });

    // Draw handwritten signature above the line
    drawSignatureInPDF(doc, pageWidth - 45, sigY + 10, shopInfo.signatureBase64);

    doc.setDrawColor(15, 23, 42);
    doc.setLineWidth(0.3);
    doc.line(pageWidth - 65, sigY + 12, pageWidth - 25, sigY + 12);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(
      shopInfo.signatoryName ? `${shopInfo.signatoryName} (Authorized Signatory)` : 'Authorized Signatory',
      pageWidth - 45,
      sigY + 17,
      { align: 'center' }
    );
  }

  // Save the generated PDF
  const prefix = (shopInfo.name || 'DREAM_SPORTS').replace(/[^a-zA-Z0-9]/g, '_');
  const filename = `${prefix}_Bill_${bill.billNumber}.pdf`;
  return { doc, filename };
};

export const exportSingleBillPDF = (bill: Bill, shopInfo: ShopInfo) => {
  const { doc, filename } = generateSingleBillPDFDoc(bill, shopInfo);
  doc.save(filename);
};

export const generateSingleEstimatePDFDoc = (estimate: Estimate, shopInfo: ShopInfo): { doc: jsPDF; filename: string } => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();

  // Header Brand Background
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 32, 'F');

  // Shop Brand Header
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(shopInfo.name || 'DREAM SPORTS', 14, 12);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(251, 191, 36);
  doc.text(shopInfo.tagline || 'DREAM IT..! BELIEVE IT..! ACHIEVE IT..!', 14, 18);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(226, 232, 240);
  doc.text(shopInfo.address || '', 14, 24);
  const extraContact = shopInfo.gstin ? ` | GSTIN: ${shopInfo.gstin}` : '';
  doc.text(`Ph: ${shopInfo.phone} | Email: ${shopInfo.email}${extraContact}`, 14, 29);

  // Top Right Logo Emblem Badge
  drawLogoInPDF(doc, pageWidth - 14, 4, shopInfo.logoBase64);

  // Document Title Banner
  const isInvoice = !!estimate.isInvoice || !!estimate.billNumber;
  doc.setFillColor(241, 245, 249);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(14, 36, pageWidth - 28, 10, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text(isInvoice ? 'OFFICIAL TAX INVOICE / BILL' : 'OFFICIAL ESTIMATE QUOTATION', pageWidth / 2, 42.5, { align: 'center' });

  // Customer info Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, 49, pageWidth - 28, 22, 2, 2, 'FD');

  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(100, 116, 139);
  doc.text('CUSTOMER DETAILS:', 18, 55);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(estimate.customerName, 18, 60);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);
  doc.text(`Mobile: ${estimate.mobileNumber}`, 18, 65);

  // Right column: Number info
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(100, 116, 139);
  doc.text(isInvoice && estimate.billNumber ? 'BILL / INVOICE NO:' : 'ESTIMATE NO:', pageWidth - 75, 55);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 138);
  doc.text(estimate.billNumber || estimate.estimateNumber, pageWidth - 75, 60);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);
  doc.text(`Date: ${estimate.date}  |  Status: ${estimate.status}`, pageWidth - 75, 65);

  // Table
  const tableData = estimate.items.map((item, idx) => [
    idx + 1,
    item.productName,
    item.quantity,
    `Rs. ${item.rate.toLocaleString('en-IN')}`,
    `Rs. ${item.amount.toLocaleString('en-IN')}`,
  ]);

  autoTable(doc, {
    startY: 75,
    head: [['S.NO', 'PRODUCT DESCRIPTION', 'QTY', 'RATE (RS)', 'AMOUNT (RS)']],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9,
      halign: 'center',
    },
    columnStyles: {
      0: { halign: 'center', cellWidth: 15 },
      1: { halign: 'left' },
      2: { halign: 'center', cellWidth: 20 },
      3: { halign: 'right', cellWidth: 32 },
      4: { halign: 'right', cellWidth: 35, fontStyle: 'bold' },
    },
    styles: {
      fontSize: 9,
      cellPadding: 3,
      textColor: [30, 41, 59],
      lineColor: [203, 213, 225],
    },
    margin: { left: 14, right: 14 },
  });

  const finalY = (doc as any).lastAutoTable.finalY + 6;
  const summaryBoxWidth = 85;
  const summaryBoxX = pageWidth - 14 - summaryBoxWidth;

  const received = estimate.receivedAmount !== undefined ? estimate.receivedAmount : 0;
  const balance = estimate.remainingAmount !== undefined ? estimate.remainingAmount : Math.max(0, estimate.totalAmount - received);
  const hasTxn = (isInvoice || received > 0) && estimate.paymentMethod !== 'Cash' && estimate.transactionId;
  const boxHeight = isInvoice || received > 0 ? (hasTxn ? 40 : 34) : 14;

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(summaryBoxX, finalY, summaryBoxWidth, boxHeight, 2, 2, 'FD');

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('Total Amount:', summaryBoxX + 4, finalY + 7);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(`Rs. ${estimate.totalAmount.toLocaleString('en-IN')}`, pageWidth - 18, finalY + 7, { align: 'right' });

  if (isInvoice || received > 0) {
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(`Paid Amount (${estimate.paymentMethod || 'UPI/Cash'}):`, summaryBoxX + 4, finalY + 14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(4, 120, 87);
    doc.text(`Rs. ${received.toLocaleString('en-IN')}`, pageWidth - 18, finalY + 14, { align: 'right' });

    let curY = finalY + 21;
    if (hasTxn) {
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);
      doc.text('Txn / Ref ID:', summaryBoxX + 4, curY);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(30, 64, 175);
      doc.text(`${estimate.transactionId}`, pageWidth - 18, curY, { align: 'right' });
      curY += 7;
    }

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text('Balance Due:', summaryBoxX + 4, curY);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(balance > 0 ? 190 : 4, balance > 0 ? 18 : 120, balance > 0 ? 60 : 87);
    doc.text(`Rs. ${balance.toLocaleString('en-IN')}`, pageWidth - 18, curY, { align: 'right' });
    curY += 7;

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(71, 85, 105);
    doc.text('Status:', summaryBoxX + 4, curY);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(balance === 0 ? 4 : 180, balance === 0 ? 120 : 83, balance === 0 ? 87 : 9);
    doc.text(estimate.paymentStatus || (balance === 0 ? 'PAID' : 'PENDING'), pageWidth - 18, curY, { align: 'right' });
  }

  // Footer & Signature
  doc.setFontSize(8);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(100, 116, 139);
  doc.text('Thank You Visit Again...!', 14, finalY + 10);
  doc.text('* Official quotation generated by DREAM SPORTS.', 14, finalY + 16);

  const sigY = finalY + 44;
  if (sigY < 275) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    doc.text(`For ${shopInfo.name || 'DREAM SPORTS'}`, pageWidth - 45, sigY, { align: 'center' });

    // Draw handwritten signature above the line
    drawSignatureInPDF(doc, pageWidth - 45, sigY + 10, shopInfo.signatureBase64);

    doc.setDrawColor(15, 23, 42);
    doc.setLineWidth(0.3);
    doc.line(pageWidth - 65, sigY + 12, pageWidth - 25, sigY + 12);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(
      shopInfo.signatoryName ? `${shopInfo.signatoryName} (Authorized Signatory)` : 'Authorized Signatory',
      pageWidth - 45,
      sigY + 17,
      { align: 'center' }
    );
  }

  const prefix = (shopInfo.name || 'DREAM_SPORTS').replace(/[^a-zA-Z0-9]/g, '_');
  const filename = `${prefix}_Estimate_${estimate.estimateNumber}.pdf`;
  return { doc, filename };
};

export const exportSingleEstimatePDF = (estimate: Estimate, shopInfo: ShopInfo) => {
  const { doc, filename } = generateSingleEstimatePDFDoc(estimate, shopInfo);
  doc.save(filename);
};

/**
 * Generates and downloads a multi-row tabular PDF Report for all Bills.
 */
export const exportBillsReportPDF = (bills: Bill[], shopInfo: ShopInfo, title = 'Bills & Payments Summary Report') => {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();

  // Header Banner
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 26, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(shopInfo.name || 'DREAM SPORTS', 14, 11);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(251, 191, 36);
  doc.text(title, 14, 17);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(226, 232, 240);
  doc.text(`Generated on: ${new Date().toLocaleDateString('en-IN')} | Store Ph: ${shopInfo.phone}`, 14, 22);

  // Top Right Logo Emblem Badge
  drawLogoInPDF(doc, pageWidth - 14, 1.5, shopInfo.logoBase64);

  // Financial totals
  const totalSales = bills.reduce((sum, b) => sum + b.totalAmount, 0);
  const totalReceived = bills.reduce((sum, b) => sum + b.receivedAmount, 0);
  const totalRemaining = bills.reduce((sum, b) => sum + b.remainingAmount, 0);

  const tableData = bills.map((b, idx) => [
    idx + 1,
    b.billNumber,
    b.estimateNumber,
    b.date,
    b.customerName,
    b.mobileNumber,
    `Rs. ${b.totalAmount.toLocaleString('en-IN')}`,
    `Rs. ${b.receivedAmount.toLocaleString('en-IN')}`,
    `Rs. ${b.remainingAmount.toLocaleString('en-IN')}`,
    b.paymentStatus,
    b.paymentMethod || 'Cash',
  ]);

  autoTable(doc, {
    startY: 32,
    head: [[
      '#',
      'Bill No',
      'Ref Est',
      'Date',
      'Customer',
      'Mobile',
      'Total (Rs)',
      'Received (Rs)',
      'Remaining (Rs)',
      'Status',
      'Mode',
    ]],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
      halign: 'center',
    },
    columnStyles: {
      0: { halign: 'center', cellWidth: 10 },
      1: { halign: 'center', fontStyle: 'bold', textColor: [30, 58, 138] },
      2: { halign: 'center' },
      3: { halign: 'center' },
      4: { halign: 'left', fontStyle: 'bold' },
      5: { halign: 'center' },
      6: { halign: 'right', fontStyle: 'bold' },
      7: { halign: 'right', textColor: [4, 120, 87] },
      8: { halign: 'right', textColor: [190, 18, 60] },
      9: { halign: 'center' },
      10: { halign: 'center' },
    },
    styles: {
      fontSize: 8,
      cellPadding: 2.5,
      textColor: [30, 41, 59],
      lineColor: [203, 213, 225],
    },
    margin: { left: 14, right: 14 },
  });

  const finalY = (doc as any).lastAutoTable.finalY + 6;
  if (finalY < 190) {
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(14, finalY, pageWidth - 28, 14, 2, 2, 'FD');

    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(`Total Records: ${bills.length}`, 20, finalY + 9);
    doc.text(`Total Sales: Rs. ${totalSales.toLocaleString('en-IN')}`, 80, finalY + 9);
    doc.setTextColor(4, 120, 87);
    doc.text(`Total Received: Rs. ${totalReceived.toLocaleString('en-IN')}`, 150, finalY + 9);
    doc.setTextColor(190, 18, 60);
    doc.text(`Total Pending: Rs. ${totalRemaining.toLocaleString('en-IN')}`, 220, finalY + 9);
  }

  doc.save('DREAM_SPORTS_Bills_Report.pdf');
};

/**
 * Generates and downloads a multi-row tabular PDF Report for all Estimates.
 */
export const exportEstimatesReportPDF = (estimates: Estimate[], shopInfo: ShopInfo, title = 'Estimates Quotation Report') => {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 26, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(shopInfo.name || 'DREAM SPORTS', 14, 11);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(251, 191, 36);
  doc.text(title, 14, 17);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(226, 232, 240);
  doc.text(`Generated on: ${new Date().toLocaleDateString('en-IN')} | Store Ph: ${shopInfo.phone}`, 14, 22);

  // Top Right Logo Emblem Badge
  drawLogoInPDF(doc, pageWidth - 14, 1.5, shopInfo.logoBase64);

  const totalAmount = estimates.reduce((sum, e) => sum + e.totalAmount, 0);

  const tableData = estimates.map((e, idx) => [
    idx + 1,
    e.estimateNumber,
    e.date,
    e.customerName,
    e.mobileNumber,
    e.items.length,
    `Rs. ${e.totalAmount.toLocaleString('en-IN')}`,
    e.status,
  ]);

  autoTable(doc, {
    startY: 32,
    head: [[
      '#',
      'Estimate No',
      'Date',
      'Customer',
      'Mobile',
      'Items Count',
      'Total Amount (Rs)',
      'Status',
    ]],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
      halign: 'center',
    },
    columnStyles: {
      0: { halign: 'center', cellWidth: 10 },
      1: { halign: 'center', fontStyle: 'bold', textColor: [30, 58, 138] },
      2: { halign: 'center' },
      3: { halign: 'left', fontStyle: 'bold' },
      4: { halign: 'center' },
      5: { halign: 'center' },
      6: { halign: 'right', fontStyle: 'bold' },
      7: { halign: 'center' },
    },
    styles: {
      fontSize: 8,
      cellPadding: 2.5,
      textColor: [30, 41, 59],
      lineColor: [203, 213, 225],
    },
    margin: { left: 14, right: 14 },
  });

  const finalY = (doc as any).lastAutoTable.finalY + 6;
  if (finalY < 190) {
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(14, finalY, pageWidth - 28, 14, 2, 2, 'FD');

    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(`Total Estimates: ${estimates.length}`, 20, finalY + 9);
    doc.text(`Total Cumulative Quotation Value: Rs. ${totalAmount.toLocaleString('en-IN')}`, 100, finalY + 9);
  }

  doc.save('DREAM_SPORTS_Estimates_Report.pdf');
};
