// Report generation service for Excel and PDF exports
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { FormSubmission } from './data-service';

export type ReportPeriod = 'daily' | 'weekly' | 'monthly';
export type ReportFormat = 'excel' | 'pdf';

export interface ReportFilter {
  period: ReportPeriod;
  startDate: string;
  endDate: string;
}

// Helper to filter submissions by date range
export function filterSubmissionsByDateRange(
  submissions: FormSubmission[],
  startDate: string,
  endDate: string
): FormSubmission[] {
  return submissions.filter(s => {
    const submissionDate = new Date(s.date);
    const start = new Date(startDate);
    const end = new Date(endDate);
    return submissionDate >= start && submissionDate <= end;
  });
}

// Get date range for report period
export function getDateRangeForPeriod(period: ReportPeriod): { startDate: string; endDate: string } {
  const today = new Date();
  const endDate = today.toISOString().split('T')[0];
  let startDate: string;

  switch (period) {
    case 'daily':
      startDate = endDate;
      break;
    case 'weekly':
      const weekAgo = new Date(today);
      weekAgo.setDate(today.getDate() - 7);
      startDate = weekAgo.toISOString().split('T')[0];
      break;
    case 'monthly':
      const monthAgo = new Date(today);
      monthAgo.setMonth(today.getMonth() - 1);
      startDate = monthAgo.toISOString().split('T')[0];
      break;
  }

  return { startDate, endDate };
}

// Format data for export
function formatSubmissionForExport(submission: FormSubmission) {
  return {
    Date: new Date(submission.date).toLocaleDateString(),
    'Machine Number': submission.machineNumber,
    'Work Item': submission.workItem,
    'Employee Number': submission.employeeNumber,
    'Start-up Cleared': submission.startupCleared,
    'MQR Sign-off': submission.mqrSignOff,
    Signature: submission.signature,
    Status: submission.status,
    'Created At': new Date(submission.createdAt).toLocaleString(),
  };
}

// Generate Excel report
export function generateExcelReport(
  submissions: FormSubmission[],
  period: ReportPeriod,
  startDate: string,
  endDate: string
): void {
  // Filter submissions
  const filtered = filterSubmissionsByDateRange(submissions, startDate, endDate);

  // Create workbook
  const wb = XLSX.utils.book_new();

  // Summary sheet
  const summaryData = [
    ['Production Report'],
    ['Period:', period.toUpperCase()],
    ['Date Range:', `${new Date(startDate).toLocaleDateString()} - ${new Date(endDate).toLocaleDateString()}`],
    ['Total Submissions:', filtered.length],
    ['Active:', filtered.filter(s => s.status === 'Active').length],
    ['Inactive:', filtered.filter(s => s.status === 'Inactive').length],
    [],
  ];

  const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(wb, summarySheet, 'Summary');

  // Main data sheet
  const mainData = filtered.map(formatSubmissionForExport);
  const mainSheet = XLSX.utils.json_to_sheet(mainData);
  XLSX.utils.book_append_sheet(wb, mainSheet, 'Submissions');

  // Time slots detail sheet
  const timeSlotData: any[] = [];
  filtered.forEach(submission => {
    submission.timeSlots.forEach(slot => {
      if (slot.item || slot.goodQty || slot.rejectsQty) {
        const rejectPercentage = calculateRejectPercentage(slot.goodQty, slot.rejectsQty);
        timeSlotData.push({
          Date: new Date(submission.date).toLocaleDateString(),
          Machine: submission.machineNumber,
          Time: slot.time,
          Hour: slot.hour || '',
          Item: slot.item,
          'OP/AUTO': slot.opAuto,
          Cycle: slot.cycle,
          Counter: slot.counter,
          'Good Qty': slot.goodQty,
          'Rejects Qty': slot.rejectsQty,
          'Reject %': rejectPercentage.toFixed(2) + '%',
          Comments: slot.comments,
          'QC Check': slot.qcCheck,
        });
      }
    });
  });

  if (timeSlotData.length > 0) {
    const timeSlotSheet = XLSX.utils.json_to_sheet(timeSlotData);
    XLSX.utils.book_append_sheet(wb, timeSlotSheet, 'Time Slots Detail');
  }

  // Generate filename
  const filename = `production-report-${period}-${startDate}-to-${endDate}.xlsx`;

  // Download
  XLSX.writeFile(wb, filename);
}

// Generate PDF report
export function generatePDFReport(
  submissions: FormSubmission[],
  period: ReportPeriod,
  startDate: string,
  endDate: string
): void {
  // Filter submissions
  const filtered = filterSubmissionsByDateRange(submissions, startDate, endDate);

  // Create PDF
  const doc = new jsPDF();

  // Title
  doc.setFontSize(18);
  doc.text('OPTOPLAST CC - Production Report', 14, 20);

  // Report info
  doc.setFontSize(11);
  doc.text(`Period: ${period.toUpperCase()}`, 14, 30);
  doc.text(`Date Range: ${new Date(startDate).toLocaleDateString()} - ${new Date(endDate).toLocaleDateString()}`, 14, 36);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 42);

  // Summary statistics
  doc.setFontSize(14);
  doc.text('Summary', 14, 52);
  doc.setFontSize(10);
  doc.text(`Total Submissions: ${filtered.length}`, 14, 60);
  doc.text(`Active: ${filtered.filter(s => s.status === 'Active').length}`, 14, 66);
  doc.text(`Inactive: ${filtered.filter(s => s.status === 'Inactive').length}`, 14, 72);

  // Submissions table
  const submissionTableData = filtered.map(s => [
    new Date(s.date).toLocaleDateString(),
    s.machineNumber,
    s.workItem,
    s.employeeNumber,
    s.status,
  ]);

  autoTable(doc, {
    startY: 80,
    head: [['Date', 'Machine', 'Work Item', 'Employee', 'Status']],
    body: submissionTableData,
    theme: 'grid',
    headStyles: { fillColor: [66, 139, 202] },
    styles: { fontSize: 8 },
  });

  // Time slots detail on new page
  doc.addPage();
  doc.setFontSize(14);
  doc.text('Time Slots Detail', 14, 20);

  const timeSlotTableData: any[] = [];
  filtered.forEach(submission => {
    submission.timeSlots.forEach(slot => {
      if (slot.item || slot.goodQty || slot.rejectsQty) {
        const rejectPercentage = calculateRejectPercentage(slot.goodQty, slot.rejectsQty);
        timeSlotTableData.push([
          new Date(submission.date).toLocaleDateString(),
          submission.machineNumber,
          slot.time,
          slot.item,
          slot.goodQty,
          slot.rejectsQty,
          rejectPercentage.toFixed(2) + '%',
          slot.qcCheck,
        ]);
      }
    });
  });

  autoTable(doc, {
    startY: 28,
    head: [['Date', 'Machine', 'Time', 'Item', 'Good Qty', 'Rejects', 'Reject %', 'QC Check']],
    body: timeSlotTableData,
    theme: 'grid',
    headStyles: { fillColor: [66, 139, 202] },
    styles: { fontSize: 7 },
  });

  // Generate filename
  const filename = `production-report-${period}-${startDate}-to-${endDate}.pdf`;

  // Download
  doc.save(filename);
}

// Calculate reject percentage
function calculateRejectPercentage(goodQty: string, rejectsQty: string): number {
  const good = parseFloat(goodQty) || 0;
  const rejects = parseFloat(rejectsQty) || 0;
  const total = good + rejects;
  
  if (total === 0) return 0;
  return (rejects / total) * 100;
}

// Export report based on format
export function exportReport(
  submissions: FormSubmission[],
  period: ReportPeriod,
  format: ReportFormat,
  startDate?: string,
  endDate?: string
): void {
  // Get date range if not provided
  const dateRange = startDate && endDate 
    ? { startDate, endDate }
    : getDateRangeForPeriod(period);

  if (format === 'excel') {
    generateExcelReport(submissions, period, dateRange.startDate, dateRange.endDate);
  } else {
    generatePDFReport(submissions, period, dateRange.startDate, dateRange.endDate);
  }
}
