import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { Order } from '../types';

export function exportToCSV(data: Record<string, any>[], filename: string = 'export.csv') {
  if (!data || !data.length) return;
  
  const headers = Object.keys(data[0]);
  const csvRows: string[] = [];
  
  csvRows.push(headers.join(','));
  
  for (const row of data) {
    const values = headers.map(header => {
      const escaped = ('' + (row[header] ?? '')).replace(/"/g, '\\"');
      return `"${escaped}"`;
    });
    csvRows.push(values.join(','));
  }
  
  const csvContent = csvRows.join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportToExcel(data: Record<string, any>[], filename: string = 'report.xlsx') {
  if (!data || !data.length) return;
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'ReportData');
  XLSX.writeFile(workbook, filename);
}

export function generateOrderInvoicePDF(order: Order) {
  const doc = new jsPDF();
  
  // Header Branding
  doc.setFillColor(211, 47, 47); // #E7180B
  doc.rect(0, 0, 210, 30, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.text('FRESH CATCH', 14, 18);
  doc.setFontSize(10);
  doc.text('TAX INVOICE & DELIVERY CHALLAN', 14, 25);
  
  doc.setTextColor(50, 50, 50);
  doc.setFontSize(10);
  doc.text(`Invoice No: INV-${order.orderNumber}`, 140, 15);
  doc.text(`Date: ${new Date(order.createdAt).toLocaleDateString()}`, 140, 22);
  
  // Customer & Business Details
  doc.setFontSize(11);
  doc.setTextColor(0, 0, 0);
  doc.text('Billed To:', 14, 40);
  doc.setFontSize(10);
  doc.setTextColor(70, 70, 70);
  doc.text(`Customer: ${order.customerName}`, 14, 46);
  doc.text(`Phone: ${order.customerPhone}`, 14, 52);
  doc.text(`Email: ${order.customerEmail}`, 14, 58);
  doc.text(`Address: ${order.shippingAddress.substring(0, 55)}`, 14, 64);
  
  doc.setFontSize(11);
  doc.setTextColor(0, 0, 0);
  doc.text('Supplier / Merchant:', 120, 40);
  doc.setFontSize(10);
  doc.setTextColor(70, 70, 70);
  doc.text('Fresh Catch Hub', 120, 46);
  doc.text('GSTIN: 27AAACF7777S1Z3', 120, 52);
  doc.text('Cold Store Pier 12, Sassoon Dock, Mumbai', 120, 58);
  doc.text('Support: 1800-777-8888', 120, 64);
  
  // Table Items
  const tableData = order.items.map((item, idx) => [
    idx + 1,
    item.name,
    `₹${item.price}`,
    `${item.quantity} ${item.unit}`,
    `₹${(item.price * item.quantity).toFixed(2)}`
  ]);
  
  autoTable(doc, {
    startY: 75,
    head: [['#', 'Seafood Product', 'Unit Price', 'Quantity', 'Total']],
    body: tableData,
    headStyles: { fillColor: [211, 47, 47] },
    styles: { fontSize: 9 }
  });
  
  // Summary
  const finalY = (doc as any).lastAutoTable.finalY || 130;
  const taxAmount = Number(order.taxAmount ?? Number((order.totalAmount * 0.05).toFixed(2)));
  const calculatedGrandTotal = Number(
    order.grandTotal || order.totalAmount + taxAmount + order.deliveryFee - order.discountAmount,
  );
  doc.setFontSize(10);
  doc.text(`Subtotal: ₹${order.totalAmount.toFixed(2)}`, 132, finalY + 10);
  doc.text(`GST / Tax: ₹${taxAmount.toFixed(2)}`, 132, finalY + 16);
  doc.text(`Delivery Fee (₹10/km): ₹${order.deliveryFee.toFixed(2)}`, 132, finalY + 22);
  doc.text(`Discount: -₹${order.discountAmount.toFixed(2)}`, 132, finalY + 28);
  
  doc.setFontSize(12);
  doc.setTextColor(211, 47, 47);
  doc.text(`Grand Total: ₹${calculatedGrandTotal.toFixed(2)}`, 132, finalY + 36);

  doc.setFontSize(9);
  doc.setTextColor(50, 50, 50);
  doc.text(`Payment: ${order.paymentMethod} (${order.paymentStatus})`, 14, finalY + 12);
  doc.text(`Delivery Status: ${order.deliveryStatus}`, 14, finalY + 18);
  
  doc.setFontSize(9);
  doc.setTextColor(120, 120, 120);
  doc.text('Thank you for choosing Fresh Catch! Storage instructions: Keep chilled 0-4°C.', 14, finalY + 50);
  
  doc.save(`Invoice_${order.orderNumber}.pdf`);
}
