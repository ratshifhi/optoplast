// PDF Generation Service for all forms
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export class PDFService {
  private static addHeader(doc: jsPDF, title: string, formNumber?: string) {
    // Minimal company header
    doc.setFillColor(37, 99, 235); // Blue background
    doc.rect(0, 0, doc.internal.pageSize.width, 25, 'F');
    
    doc.setTextColor(255, 255, 255); // White text
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('OPTOPLAST CC', 20, 16);
    
    // Form title on same line as company name
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(title, 100, 16);
    
    // Form number on same line if provided
    if (formNumber) {
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text(formNumber, doc.internal.pageSize.width - 60, 16);
    }
    
    // Date generated at bottom
    doc.setFontSize(7);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 20, doc.internal.pageSize.height - 8);
    
    return 32; // Return Y position for content start (minimal spacing)
  }

  private static addFooter(doc: jsPDF) {
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(100, 100, 100);
      doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.width - 30, doc.internal.pageSize.height - 10);
    }
  }

  private static addFormInfo(doc: jsPDF, data: any, yPos: number): number {
    // Compact form information section with 2-column layout
    const fields = [];
    
    if (data.date || data.dateValue) fields.push({ label: 'Date', value: data.date || data.dateValue });
    if (data.byKValentyn || data.supervisor || data.completedBy) fields.push({ label: 'By', value: data.byKValentyn || data.supervisor || data.completedBy });
    if (data.status) fields.push({ label: 'Status', value: data.status });
    if (data.revision) fields.push({ label: 'Revision', value: data.revision });
    
    if (fields.length === 0) return yPos;
    
    // Calculate height based on number of rows needed (2 columns)
    const rows = Math.ceil(fields.length / 2);
    const boxHeight = 8 + (rows * 6);
    
    doc.setFillColor(248, 250, 252);
    doc.rect(15, yPos, doc.internal.pageSize.width - 30, boxHeight, 'F');
    
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    
    const leftCol = 20;
    const rightCol = 110;
    let leftY = yPos + 6;
    let rightY = yPos + 6;
    
    fields.forEach((field, index) => {
      const text = `${field.label}: ${field.value}`;
      
      if (index % 2 === 0) {
        doc.text(text, leftCol, leftY);
        leftY += 6;
      } else {
        doc.text(text, rightCol, rightY);
        rightY += 6;
      }
    });
    
    return yPos + boxHeight + 5;
  }

  // Cleaning Record PDF
  static generateCleaningRecordPDF(data: any): Uint8Array {
    const doc = new jsPDF();
    let yPos = this.addHeader(doc, 'Cleaning Record', data.formNumber);
    
    // Form information
    yPos = this.addFormInfo(doc, data, yPos);
    
    // Additional cleaning record info in 2-column grid
    const additionalFields = [];
    if (data.cleanerName) additionalFields.push({ label: 'Cleaner Name', value: data.cleanerName });
    if (data.cleanerInitial) additionalFields.push({ label: 'Cleaner Initial', value: data.cleanerInitial });
    if (data.checkedBy) additionalFields.push({ label: 'Checked By', value: data.checkedBy });
    
    if (additionalFields.length > 0) {
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text('Cleaning Details', 20, yPos);
      yPos += 8;
      
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      
      const leftCol = 20;
      const rightCol = 110;
      let leftY = yPos;
      let rightY = yPos;
      
      additionalFields.forEach((field, index) => {
        const text = `${field.label}: ${field.value}`;
        if (index % 2 === 0) {
          doc.text(text, leftCol, leftY);
          leftY += 6;
        } else {
          doc.text(text, rightCol, rightY);
          rightY += 6;
        }
      });
      
      yPos = Math.max(leftY, rightY) + 5;
    }
    
    // Cleaning schedule table
    if (data.entries && data.entries.length > 0) {
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text('Cleaning Schedule', 20, yPos);
      yPos += 8;
      
      const tableData = data.entries.map((entry: any) => [
        entry.area || '',
        entry.frequency || '',
        entry.week1Mon || '', entry.week1Tues || '', entry.week1Wed || '', entry.week1Thurs || '', entry.week1Fri || '',
        entry.week2Mon || '', entry.week2Tues || '', entry.week2Wed || '', entry.week2Thurs || '', entry.week2Fri || '',
        entry.week3Mon || '', entry.week3Tues || '', entry.week3Wed || '', entry.week3Thurs || '', entry.week3Fri || ''
      ]);

      autoTable(doc, {
        head: [['Area', 'Frequency', 'W1-Mon', 'W1-Tue', 'W1-Wed', 'W1-Thu', 'W1-Fri', 'W2-Mon', 'W2-Tue', 'W2-Wed', 'W2-Thu', 'W2-Fri', 'W3-Mon', 'W3-Tue', 'W3-Wed', 'W3-Thu', 'W3-Fri']],
        body: tableData,
        startY: yPos,
        styles: { fontSize: 7, cellPadding: 2 },
        headStyles: { fillColor: [37, 99, 235], textColor: [255, 255, 255] },
        alternateRowStyles: { fillColor: [248, 250, 252] }
      });
    }

    this.addFooter(doc);
    return new Uint8Array(doc.output('arraybuffer') as ArrayBuffer);
  }

  // Machine Production Sheet PDF
  static generateMachineProductionSheetPDF(data: any): Uint8Array {
    const doc = new jsPDF();
    let yPos = this.addHeader(doc, 'Machine Production Sheet', 'F-03-01-01');
    
    // Compact machine info - single line (without date since it's in form info)
    doc.setFillColor(248, 250, 252);
    doc.rect(15, yPos, doc.internal.pageSize.width - 30, 12, 'F');
    
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    
    let infoText = '';
    if (data.machineNumber) infoText += `Machine: ${data.machineNumber}`;
    if (data.employeeNumber) infoText += ` | Employee: ${data.employeeNumber}`;
    if (data.workItem) infoText += ` | Item: ${data.workItem}`;
    
    doc.text(infoText, 20, yPos + 7);
    yPos += 17;

    // Time slots table - starts immediately (only show captured rows)
    if (data.timeSlots && data.timeSlots.length > 0) {
      // Filter out empty time slots (rows with no meaningful data)
      const capturedSlots = data.timeSlots.filter((slot: any) => {
        return slot.time || slot.item || slot.opAuto || slot.counter || 
               (slot.goodQty && slot.goodQty !== '0') || 
               (slot.rejectsQty && slot.rejectsQty !== '0') || 
               slot.comments || slot.qcCheck;
      });
      
      const tableData = capturedSlots.map((slot: any) => [
        slot.time || '',
        slot.item || '',
        slot.opAuto || '',
        slot.counter || '',
        slot.goodQty || '0',
        slot.rejectsQty || '0',
        slot.comments || '',
        slot.qcCheck || ''
      ]);

      if (tableData.length > 0) {
        autoTable(doc, {
          head: [['TIME', 'ITEM', 'OP/AUTO', 'COUNTER', 'GOOD Qty', 'REJECTS Qty', 'COMMENTS/MEASUREMENTS', 'QC Check']],
          body: tableData,
          startY: yPos,
          styles: { 
            fontSize: 7, 
            cellPadding: 1.5,
            overflow: 'linebreak',
            cellWidth: 'wrap',
            halign: 'center',
            lineWidth: 0.1,
            lineColor: [200, 200, 200]
          },
          headStyles: { 
            fillColor: [37, 99, 235], 
            textColor: [255, 255, 255], 
            fontStyle: 'bold',
            fontSize: 7,
            halign: 'center',
            cellPadding: 2
          },
          alternateRowStyles: { fillColor: [248, 250, 252] },
          columnStyles: {
            0: { cellWidth: 15, halign: 'center' },  // TIME
            1: { cellWidth: 28, halign: 'left' },    // ITEM
            2: { cellWidth: 16, halign: 'center' },  // OP/AUTO
            3: { cellWidth: 18, halign: 'center' },  // COUNTER
            4: { cellWidth: 16, halign: 'center' },  // GOOD Qty
            5: { cellWidth: 18, halign: 'center' },  // REJECTS Qty
            6: { cellWidth: 50, halign: 'left' },    // COMMENTS
            7: { cellWidth: 16, halign: 'center' }   // QC Check
          },
          margin: { left: 10, right: 10 },
          tableWidth: 'auto'
        });
      }
    }

    this.addFooter(doc);
    return new Uint8Array(doc.output('arraybuffer') as ArrayBuffer);
  }

  // Supplier Inspection PDF
  static generateSupplierInspectionPDF(data: any): Uint8Array {
    const doc = new jsPDF();
    let yPos = this.addHeader(doc, 'Supplier Inspection', data.formNumber);
    
    // Form information
    yPos = this.addFormInfo(doc, data, yPos);

    // Supplier details in 2-column grid
    const additionalFields = [];
    if (data.supplier) additionalFields.push({ label: 'Supplier', value: data.supplier });
    if (data.inspector) additionalFields.push({ label: 'Inspector', value: data.inspector });
    
    if (additionalFields.length > 0) {
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text('Inspection Details', 20, yPos);
      yPos += 8;
      
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      
      const leftCol = 20;
      const rightCol = 110;
      let leftY = yPos;
      let rightY = yPos;
      
      additionalFields.forEach((field, index) => {
        const text = `${field.label}: ${field.value}`;
        if (index % 2 === 0) {
          doc.text(text, leftCol, leftY);
          leftY += 6;
        } else {
          doc.text(text, rightCol, rightY);
          rightY += 6;
        }
      });
      
      yPos = Math.max(leftY, rightY) + 5;
    }

    // Inspection items table
    if (data.entries && data.entries.length > 0) {
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text('Inspection Items', 20, yPos);
      yPos += 8;
      
      const tableData = data.entries.map((entry: any) => [
        entry.item || '',
        entry.specification || '',
        entry.result || '',
        entry.status || '',
        entry.remarks || ''
      ]);

      autoTable(doc, {
        head: [['Item', 'Specification', 'Result', 'Status', 'Remarks']],
        body: tableData,
        startY: yPos,
        styles: { fontSize: 7, cellPadding: 2 },
        headStyles: { fillColor: [37, 99, 235], textColor: [255, 255, 255] },
        alternateRowStyles: { fillColor: [248, 250, 252] }
      });
    }

    this.addFooter(doc);
    return new Uint8Array(doc.output('arraybuffer') as ArrayBuffer);
  }

  // Delivery Note PDF
  static generateDeliveryNotePDF(data: any): Uint8Array {
    const doc = new jsPDF();
    let yPos = this.addHeader(doc, 'Delivery Note', data.deliveryNoteNumber);
    
    // Date section only (removed status)
    doc.setFillColor(248, 250, 252);
    doc.rect(15, yPos, doc.internal.pageSize.width - 30, 18, 'F');
    
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    
    if (data.date) {
      doc.text(`Date: ${data.date}`, 20, yPos + 10);
    }
    
    yPos += 23;

    // Compact customer information section
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('Customer Information', 20, yPos);
    yPos += 6;
    
    doc.setFillColor(248, 250, 252);
    doc.rect(15, yPos, doc.internal.pageSize.width - 30, 16, 'F');
    
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(`Customer: ${data.customerName || 'N/A'}`, 20, yPos + 9);
    doc.text(`Email: ${data.customerEmail || 'N/A'}`, 110, yPos + 9);
    
    yPos += 21;

    // Items table with compact styling
    if (data.items && data.items.length > 0) {
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text('Delivery Items', 20, yPos);
      yPos += 6;
      
      const tableData = data.items.map((item: any) => [
        item.productCode || '',
        item.productName || '',
        item.notes || '',
        (item.quantity || '0').toString(),
        item.unit || '',
        item.batchNumber || ''
      ]);

      autoTable(doc, {
        head: [['Code', 'Product', 'Notes', 'Qty', 'Unit', 'Batch #']],
        body: tableData,
        startY: yPos,
        styles: { 
          fontSize: 8, 
          cellPadding: 2,
          overflow: 'linebreak',
          cellWidth: 'wrap'
        },
        headStyles: { 
          fillColor: [37, 99, 235], 
          textColor: [255, 255, 255], 
          fontStyle: 'bold',
          halign: 'left',
          fontSize: 8
        },
        alternateRowStyles: { fillColor: [248, 250, 252] },
        columnStyles: {
          0: { cellWidth: 25 },
          1: { cellWidth: 42 },
          2: { cellWidth: 48 },
          3: { cellWidth: 15, halign: 'center' },
          4: { cellWidth: 18 },
          5: { cellWidth: 27 }
        },
        margin: { left: 15, right: 15 }
      });

      // Get the final Y position after the table
      const finalY = (doc as any).lastAutoTable.finalY || yPos + 20;
      yPos = finalY + 10;
    } else {
      yPos += 8;
    }

    // Compact signature section - always on same page
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('Signatures', 20, yPos);
    yPos += 5;
    
    // Draw compact signature boxes
    doc.setDrawColor(150, 150, 150);
    doc.setLineWidth(0.5);
    
    // Delivered By signature box
    doc.rect(20, yPos, 80, 28);
    
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text('Delivered By:', 23, yPos + 6);
    
    if (data.deliveredBy) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.text(data.deliveredBy, 23, yPos + 13);
    }
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(100, 100, 100);
    doc.text('Signature:', 23, yPos + 20);
    doc.line(23, yPos + 25, 95, yPos + 25);
    
    // Received By signature box
    doc.setTextColor(0, 0, 0);
    doc.rect(110, yPos, 80, 28);
    
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text('Received By:', 113, yPos + 6);
    
    if (data.receivedBy) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.text(data.receivedBy, 113, yPos + 13);
    }
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(100, 100, 100);
    doc.text('Signature:', 113, yPos + 20);
    doc.line(113, yPos + 25, 185, yPos + 25);

    this.addFooter(doc);
    return new Uint8Array(doc.output('arraybuffer') as ArrayBuffer);
  }

  // Generic form PDF generator
  static generateGenericFormPDF(data: any, title: string, formNumber?: string): Uint8Array {
    const doc = new jsPDF();
    let yPos = this.addHeader(doc, title, formNumber);
    
    // Form information
    yPos = this.addFormInfo(doc, data, yPos);

    // Additional form-specific fields in 2-column grid
    const excludeFields = ['id', 'createdAt', 'updatedAt', 'entries', 'items', 'timeSlots', 'date', 'dateValue', 'formNumber', 'revision', 'status', 'byKValentyn', 'supervisor', 'completedBy', 'email'];
    const formFields = Object.keys(data).filter(key => !excludeFields.includes(key) && data[key] && data[key] !== '');
    
    if (formFields.length > 0) {
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text('Additional Information', 20, yPos);
      yPos += 8;
      
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      
      const leftCol = 20;
      const rightCol = 110;
      let leftY = yPos;
      let rightY = yPos;
      
      formFields.forEach((field, index) => {
        const label = field.charAt(0).toUpperCase() + field.slice(1).replace(/([A-Z])/g, ' $1');
        const text = `${label}: ${data[field]}`;
        
        if (index % 2 === 0) {
          doc.text(text, leftCol, leftY);
          leftY += 6;
        } else {
          doc.text(text, rightCol, rightY);
          rightY += 6;
        }
      });
      
      yPos = Math.max(leftY, rightY) + 5;
    }

    // Entries table (if exists)
    if (data.entries && data.entries.length > 0) {
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text('Form Entries', 20, yPos);
      yPos += 8;
      
      const firstEntry = data.entries[0];
      const headers = Object.keys(firstEntry).filter(key => 
        !['id', 'createdAt', 'updatedAt'].includes(key)
      );

      const tableData = data.entries.map((entry: any) => 
        headers.map(header => {
          const value = entry[header];
          if (value === null || value === undefined) return '';
          if (typeof value === 'boolean') return value ? 'Yes' : 'No';
          return String(value);
        })
      );

      const headerLabels = headers.map(h => 
        h.charAt(0).toUpperCase() + h.slice(1).replace(/([A-Z])/g, ' $1')
      );

      autoTable(doc, {
        head: [headerLabels],
        body: tableData,
        startY: yPos,
        styles: { fontSize: 7, cellPadding: 2 },
        headStyles: { fillColor: [37, 99, 235], textColor: [255, 255, 255] },
        alternateRowStyles: { fillColor: [248, 250, 252] },
        columnStyles: headers.reduce((acc, _header, index) => {
          acc[index] = { cellWidth: 'auto' };
          return acc;
        }, {} as any)
      });
    }

    this.addFooter(doc);
    return new Uint8Array(doc.output('arraybuffer') as ArrayBuffer);
  }

  // Vehicle Inspection PDF
  static generateVehicleInspectionPDF(data: any): Uint8Array {
    const doc = new jsPDF();
    let yPos = this.addHeader(doc, 'Vehicle Inspection & Wash Sheet', data.formNumber);
    
    // Form information
    yPos = this.addFormInfo(doc, data, yPos);

    // Vehicle details in 2-column grid
    const additionalFields = [];
    if (data.year) additionalFields.push({ label: 'Year', value: data.year });
    if (data.completedBy) additionalFields.push({ label: 'Completed By', value: data.completedBy });
    if (data.completedDate) additionalFields.push({ label: 'Completed Date', value: data.completedDate });
    
    if (additionalFields.length > 0) {
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text('Vehicle Inspection Details', 20, yPos);
      yPos += 8;
      
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      
      const leftCol = 20;
      const rightCol = 110;
      let leftY = yPos;
      let rightY = yPos;
      
      additionalFields.forEach((field, index) => {
        const text = `${field.label}: ${field.value}`;
        if (index % 2 === 0) {
          doc.text(text, leftCol, leftY);
          leftY += 6;
        } else {
          doc.text(text, rightCol, rightY);
          rightY += 6;
        }
      });
      
      yPos = Math.max(leftY, rightY) + 5;
    }

    // Inspection items table
    if (data.entries && data.entries.length > 0) {
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text('Monthly Inspection Schedule', 20, yPos);
      yPos += 8;
      
      const tableData = data.entries.map((entry: any) => [
        entry.category || '',
        entry.item || '',
        entry.jan || '', entry.feb || '', entry.march || '', entry.april || '',
        entry.may || '', entry.june || '', entry.july || '', entry.aug || '',
        entry.sept || '', entry.oct || '', entry.nov || '', entry.dec || ''
      ]);

      autoTable(doc, {
        head: [['Category', 'Item', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']],
        body: tableData,
        startY: yPos,
        styles: { fontSize: 7, cellPadding: 2 },
        headStyles: { fillColor: [37, 99, 235], textColor: [255, 255, 255] },
        alternateRowStyles: { fillColor: [248, 250, 252] }
      });
    }

    this.addFooter(doc);
    return new Uint8Array(doc.output('arraybuffer') as ArrayBuffer);
  }

  // Oil & Water Trap PDF
  static generateOilWaterTrapPDF(data: any): Uint8Array {
    const doc = new jsPDF();
    let yPos = this.addHeader(doc, 'Oil & Water Trap Check', data.formNumber);
    
    // Form information
    yPos = this.addFormInfo(doc, data, yPos);

    // Trap details in 2-column grid
    const additionalFields = [];
    if (data.month) additionalFields.push({ label: 'Month', value: data.month });
    
    if (additionalFields.length > 0) {
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text('Oil & Water Trap Details', 20, yPos);
      yPos += 8;
      
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      
      const leftCol = 20;
      const rightCol = 110;
      let leftY = yPos;
      let rightY = yPos;
      
      additionalFields.forEach((field, index) => {
        const text = `${field.label}: ${field.value}`;
        if (index % 2 === 0) {
          doc.text(text, leftCol, leftY);
          leftY += 6;
        } else {
          doc.text(text, rightCol, rightY);
          rightY += 6;
        }
      });
      
      yPos = Math.max(leftY, rightY) + 5;
    }

    // Daily checks table
    if (data.entries && data.entries.length > 0) {
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text('Daily Check Schedule', 20, yPos);
      yPos += 8;
      
      const tableData = data.entries.map((entry: any) => {
        const row = [entry.dayOfWeek || ''];
        // Add day columns (1-27)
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

      autoTable(doc, {
        head: [headers],
        body: tableData,
        startY: yPos,
        styles: { fontSize: 6, cellPadding: 1 },
        headStyles: { fillColor: [37, 99, 235], textColor: [255, 255, 255] },
        alternateRowStyles: { fillColor: [248, 250, 252] }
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
      case 'delivery-notes':
      case 'delivery-note':
        return this.generateDeliveryNotePDF(data);
      case 'vehicle-inspection':
        return this.generateVehicleInspectionPDF(data);
      case 'oil-water-trap':
        return this.generateOilWaterTrapPDF(data);
      case 'cleaning-record':
        return this.generateCleaningRecordPDF(data);
      case 'waste-removal':
        return this.generateGenericFormPDF(data, 'Waste Removal Register', data.formNumber);
      case 'cork-received':
        return this.generateGenericFormPDF(data, 'Cork Received Register', data.formNumber);
      case 'daily-logging':
        return this.generateGenericFormPDF(data, 'Daily Logging Sheet', data.formNumber);
      case 'overall-register':
        return this.generateGenericFormPDF(data, 'Overall Register', data.formNumber);
      case 'klipdrift-register':
        return this.generateGenericFormPDF(data, 'Klipdrift Register', data.formNumber);
      case 'container-cleaning':
        return this.generateGenericFormPDF(data, 'Container Cleaning Register', data.formNumber);
      default:
        return this.generateGenericFormPDF(data, 'Form Report', data.formNumber);
    }
  }
}