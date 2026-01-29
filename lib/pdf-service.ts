// PDF Generation Service for all forms
import jsPDF from 'jspdf';
import 'jspdf-autotable';

// Extend jsPDF type to include autoTable
declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

export class PDFService {
  private static addHeader(doc: jsPDF, title: string, formNumber?: string) {
    // Company header
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('OPTOPLAST CC', 20, 20);
    
    // Form title
    doc.setFontSize(14);
    doc.text(title, 20, 35);
    
    if (formNumber) {
      doc.setFontSize(10);
      doc.text(formNumber, 20, 45);
    }
    
    // Date generated
    doc.setFontSize(8);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 20, doc.internal.pageSize.height - 10);
    
    return 55; // Return Y position for content start
  }

  private static addFooter(doc: jsPDF) {
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.width - 30, doc.internal.pageSize.height - 10);
    }
  }

  // Machine Production Sheet PDF
  static generateMachineProductionSheetPDF(data: any): Uint8Array {
    const doc = new jsPDF();
    let yPos = this.addHeader(doc, 'Machine Production Sheet', 'F-03-01-01');

    // Basic information
    doc.setFontSize(10);
    doc.text(`Date: ${data.date || 'N/A'}`, 20, yPos);
    doc.text(`Machine: ${data.machineNumber || 'N/A'}`, 120, yPos);
    yPos += 10;
    doc.text(`Employee: ${data.employeeNumber || 'N/A'}`, 20, yPos);
    doc.text(`Work Item: ${data.workItem || 'N/A'}`, 120, yPos);
    yPos += 15;

    // Time slots table
    if (data.timeSlots && data.timeSlots.length > 0) {
      const tableData = data.timeSlots.map((slot: any) => [
        slot.time || '',
        slot.item || '',
        slot.opAuto || '',
        slot.cycle || '',
        slot.counter || '',
        slot.goodQty || '0',
        slot.rejectsQty || '0',
        slot.comments || '',
        slot.qcCheck || ''
      ]);

      doc.autoTable({
        head: [['Time', 'Item', 'OP/AUTO', 'Cycle', 'Counter', 'Good Qty', 'Rejects', 'Comments', 'QC Check']],
        body: tableData,
        startY: yPos,
        styles: { fontSize: 7 },
        headStyles: { fillColor: [66, 139, 202] }
      });
    }

    this.addFooter(doc);
    return new Uint8Array(doc.output('arraybuffer') as ArrayBuffer);
  }

  // Supplier Inspection PDF
  static generateSupplierInspectionPDF(data: any): Uint8Array {
    const doc = new jsPDF();
    let yPos = this.addHeader(doc, 'Supplier Inspection', data.formNumber);

    // Basic information
    doc.setFontSize(10);
    doc.text(`Date: ${data.date || 'N/A'}`, 20, yPos);
    doc.text(`Supplier: ${data.supplier || 'N/A'}`, 120, yPos);
    yPos += 10;
    doc.text(`Inspector: ${data.inspector || 'N/A'}`, 20, yPos);
    yPos += 15;

    // Inspection items table
    if (data.entries && data.entri{
      const tableData = data.entries.map((entry: any) => [
        entry.item || '',
        entry.specification || '',
        entry.result || '',
        entry.status || '',
        entry.remarks || ''
      ]);

      doc.autoTable({
        head: [['Item', 'Specification', 'Result', 'Status', 'Remarks']],
        body: tableData,
        startY: yPos,
        styles: { fontSize: 8 },
        headStyles: { fillColor: [66, 139, 202] }
      });
    }

    this.addFooter(doc);
    return new Uint8Arut('arraybuffer') as ArrayBuffer);
  }

  // Delivery Note PDF
  static generateDeliveryNotePDF(data: any): Uint8Array {
    const doc = new jsPDF();
    let yPos = this.addHeader(doc, 'Delivery Note', data.deliveryNoteNumber);

    // Customer and delivery information
    doc.setFontSize(10);
    doc.text(`Customer: ${data.customerName || 'N/A'}`, 20, yPos);
    doc.text(`Date: ${data.date || 'N/A'}`, 120, yPos);
    yPos += 10;
    doc.text(`Delivery Address: ${data.deliveryAddress || 'N/A'}`, 20, yPos);
    yPos += 10;
    doc.text(`Driver: ${data.driverName || 'N/A'}`, 20, yPos);
    doc.text(`Vehicle: ${data.vehicleNumber || 'N/A'}`, 120, yPos);
    yPos += 15;

    // Items table
    if (data.items && data.items.length > 0) {
      const tableData = data.items.map((item: any) => [
        item.productCode || '',
        item.productName || '',
        item.quantity || '0',
        item.unit || '',
        `R${item.unitPrice?.toFixed(2) || '0.00'}`,
        `R${item.totalPrice?.toFixed(2) || '0.00'}`
      ]);

      doc.autoTable({
        head: [['Code', 'Product', 'Qty', 'Unit', 'Unit Price', 'Total']],
        body: tableData,
        startY: yPos,
        styles: { fontSize: 8 },
        headStyles: { fillColor: [66, 139, 202] }
      });

      // Totals
      const finalY = (doc as any).lastAutoTable.finalY + 10;
      doc.text(`Subtotal: R${data.subtotal?.toFixed(2) || '0.00'}`, 140, finalY);
      doc.text(`VAT (15%): R${data.taxAmount?.toFixed(2) || '0.00'}`, 140, finalY + 10);
      doc.setFont('helvetica', 'bold');
      doc.text(`Total: R${data.totalAmount?.toFixed(2) || '0.00'}`, 140, finalY + 20);
    }

    this.addFooter(doc);
    return new Uint8Array(doc.output('arraybuffer') as ArrayBuffer);
  }

  // Generic form PDF generator
  static generateGenericFormPDF(data: any, title: string, formNumber?: string): Uint8Array {
    const doc = new jsPDF();
    let yPos = this.addHeader(doc, title, formNumber);

    // Basic information
    doc.setFontSize(10);
    const basicFields = ['date', 'formNumber', 'revision', 'supervisor', 'operator', 'inspector'];
    
    basicFields.forEach(field => {
      if (data[field]) {
        doc.text(`${field.charAt(0).toUpperCase() + field.slice(1)}: ${data[field]}`, 20, yPos);
        yPos += 10;
      }
    });

    yPos += 10;

    // Entries table (if exists)
    if (data.entries && data.entries.length > 0) {
      const firstEntry = data.entries[0];
      const headers = Object.keys(firstEntry).filter(key => 
        !['id', 'createdAt', 'updatedAt'].includes(key)
      );

      const tableData = data.entries.map((entry: any) => 
        headers.map(header => entry[header] || '')
      );

      doc.autoTable({
        head: [headers.map(h => h.charAt(0).toUpperCase() + h.slice(1))],
        body: tableData,
        startY: yPos,
        styles: { fontSize: 8 },

      });
    }

    this.addFooter(doc);
    return new Uint8Array(doc.output('arraybuffer') as ArrayBuffer);
  }

  // Vehicle Inspection PDF
  static generateVehicleInspectionPDF(data: any): Uint8Array {
    const doc = new jsPDF();
    let yPos = this.addHeader(doc, 'Vehicle Inspection & Wash Sheet', data.formNumber);

    // Basic information
    doc.setFontSize(10);
    doc.text(`Year: ${data.year || 'N/A'}`, 20, yPos);
    doc.text(`Supervisor: ${data.byKValentyn || 'N/A'}`, 120, yPos);
    yPos += 10;
doc.text(`Completed By: ${data.completedBy || 'N/A'}`, 20, yPos);
    doc.text(`Date: ${data.completedDate || 'N/A'}`, 120, yPos);
    yPos += 15;

    // Inspection items table
    if (data.entries && data.entries.length > 0) {
      const tableData = data.entries.map((entry: any) => [
        entry.category || '',
        entry.item || '',
        entry.jan || '', entry.feb || '', entry.march || '', entry.april || '',
        entry.may || '', entry.june || '', entry.july || '', entry.aug || '',
        entry.sept || '', entry.oct || '', entry.nov || '', entry.dec || ''
      ]);

      doc.autoTable({
        head: [['Category', 'Item', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']],
        body: tableData,
        startY: yPos,
        styles: { fontSize: 6 },
        headStyles: { fillColor: [66, 139, 202] }
      });
    }

    this.addFooter(doc);
    return new Uint8Array(doc.output('arraybuffer') as ArrayBuffer);
  }

  // Oil & Water Trap PDF
rTrapPDF(data: any): Uint8Array {
    const doc = new jsPDF();
    let yPos = this.addHeader(doc, 'Oil & Water Trap Check', data.formNumber);

    // Basic information
    doc.setFontSize(10);
    doc.text(`Month: ${data.month || 'N/A'}`, 20, yPos);
    doc.text(`Date: ${data.date || 'N/A'}`, 120, yPos);
    yPos += 15;

    // Daily checks table
    if (data.entries && data.entries.length > 0) {
      const tableData = data.entries.map((entry: any) => {
        const row = [entry.dayOfWeek || ''];
        /d day columns (1-27)
        for (let i = 1; i <= 27; i++) {
          row.push(entry[`day${i}`] || '');
        }
        row.push(entry.checkedBy || '');
        return row;
      });

      const headers = ['Day'];
      for (let i = 1; i <= 27; i++) {
        headers.push(i.toString());
      }
      headers.push('Checked By');

      doc.autoTable({
        head: [headers],
        body: tableData,
        startY: yPos,
        styles: { fontSize: 5 },
        headStyles: { fillColor: [66, 139, 202] }
      });
    }

    this.addFooter(doc);
    return new Uint8Array(doc.output('arraybuffer') as ArrayBuffer);
  }

  // Main PDF generator that routes to specific generators
  static generateFormPDF(formType: string, data: any): Uint8Array {
    switch (formType) {
      case 'machine-production':
        return this.generateMachineProductionSheetPDF(data);
      case 'supplier-inspection':
        return this.generateSupplierInspectionPDF(data);
      case 'delivery-note':
        return this.generateyNotePDF(data);
      case 'vehicle-inspection':
        return this.generateVehicleInspectionPDF(data);
      case 'oil-water-trap':
        return this.generateOilWaterTrapPDF(data);
      case 'waste-removal':
        return this.generateGenericFormPDF(data, 'Waste Removal Register', data.formNumber);
      case 'cork-received':
        return this.generateGenericFormPDF(data, 'Cork Received Register', data.formNumber);
      case 'daily-logging':
        return this.generateGeneng Sheet', data.formNumber);
      case 'overall-register':
        return this.generateGenericFormPDF(data, 'Overall Register', data.formNumber);
      case 'klipdrift-register':
        return this.generateGenericFormPDF(data, 'Klipdrift Register', data.formNumber);
      case 'container-cleaning':
        return this.generateGenericFormPDF(data, 'Container Cleaning Register', data.formNumber);
      case 'cleaning-record':
     );
      default:
        return this.generateGenericFormPDF(data, 'Form Report', data.formNumber);
    }
  }
}