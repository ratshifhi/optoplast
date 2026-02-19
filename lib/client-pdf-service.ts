// Client-side PDF generation utility
'use client';

import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export class ClientPDFService {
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

  // Generic form PDF generator
  static generateFormPDF(data: any, title: string, formType: string): void {
    const doc = new jsPDF();
    let yPos = this.addHeader(doc, title, data.formNumber);
    
    // Form information
    yPos = this.addFormInfo(doc, data, yPos);
    yPos += 10;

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
        
        // Alternate between left and right columns
        if (index % 2 === 0) {
          doc.text(text, leftCol, leftY);
          leftY += 6;
        } else {
          doc.text(text, rightCol, rightY);
          rightY += 6;
        }
      });
      
      // Use the maximum Y position from both columns
      yPos = Math.max(leftY, rightY) + 5;
    }

    // Handle specific form types
    if (formType === 'machine-production' && data.timeSlots && data.timeSlots.length > 0) {
      this.addMachineProductionTable(doc, data, yPos);
    } else if (formType === 'delivery-notes' && data.items && data.items.length > 0) {
      this.addDeliveryNotesTable(doc, data, yPos);
    } else if (formType === 'cleaning-record' && data.entries && data.entries.length > 0) {
      this.addCleaningRecordTable(doc, data.entries, yPos);
    } else if (formType === 'vehicle-inspection' && data.entries && data.entries.length > 0) {
      this.addVehicleInspectionTable(doc, data.entries, yPos);
    } else if (formType === 'oil-water-trap' && data.entries && data.entries.length > 0) {
      this.addOilWaterTrapTable(doc, data.entries, yPos);
    } else if (data.entries && data.entries.length > 0) {
      this.addGenericTable(doc, data.entries, yPos);
    }

    this.addFooter(doc);
    
    // Generate filename
    const date = data.date || data.dateValue || new Date().toISOString().split('T')[0];
    const identifier = data.machineNumber || 
                      data.customerName || 
                      data.deliveryNoteNumber || 
                      data.formNumber ||
                      data.id ||
                      'form';
    const fileName = `${title.replace(/\s+/g, '_')}_${date}_${identifier}.pdf`;
    
    // Download the PDF
    doc.save(fileName);
  }

  private static addMachineProductionTable(doc: jsPDF, data: any, yPos: number) {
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

    // Time slots table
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
  }

  private static addDeliveryNotesTable(doc: jsPDF, data: any, yPos: number) {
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
        item.batchNumber || ''
      ]);

      autoTable(doc, {
        head: [['Code', 'Product', 'Notes', 'Qty', 'Batch #']],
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
          0: { cellWidth: 30 },
          1: { cellWidth: 50 },
          2: { cellWidth: 60 },
          3: { cellWidth: 20, halign: 'center' },
          4: { cellWidth: 30 }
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
  }

  private static addCleaningRecordTable(doc: jsPDF, entries: any[], yPos: number) {
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('Cleaning Schedule', 20, yPos);
    yPos += 8;
    
    const tableData = entries.map((entry: any) => [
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

  private static addVehicleInspectionTable(doc: jsPDF, entries: any[], yPos: number) {
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('Monthly Inspection Schedule', 20, yPos);
    yPos += 8;
    
    const tableData = entries.map((entry: any) => [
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

  private static addOilWaterTrapTable(doc: jsPDF, entries: any[], yPos: number) {
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('Daily Check Schedule', 20, yPos);
    yPos += 8;
    
    const tableData = entries.map((entry: any) => {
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

  private static addGenericTable(doc: jsPDF, entries: any[], yPos: number) {
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('Form Entries', 20, yPos);
    yPos += 8;
    
    const firstEntry = entries[0];
    const headers = Object.keys(firstEntry).filter(key => 
      !['id', 'createdAt', 'updatedAt'].includes(key)
    );

    const tableData = entries.map((entry: any) => 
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
      alternateRowStyles: { fillColor: [248, 250, 252] }
    });
  }
}