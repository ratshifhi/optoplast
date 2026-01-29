import { NextRequest, NextResponse } from 'next/server';
import { EmailService } from '@/lib/email-service';
import { PDFService } from '@/lib/pdf-service';

export async function POST(request: NextRequest) {
  try {
    const { email, formType, formData, formTitle } = await request.json();

    if (!email || !formType || !formData || !formTitle) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Generate PDF
    const pdfBuffer = PDFService.generateFormPDF(formType, formData);
    
    // Create filename
    const date = formData.date || new Date().toISOString().split('T')[0];
    const identifier = formData.machineNumber || formData.customerName || formData.deliveryNoteNumber || 'form';
    const fileName = `${formTitle.replace(/\s+/g, '_')}_${date}_${identifier}.pdf`;

    // Send email with PDF attachment
    await EmailService.sendFormPDFEmail(
      email,
      formTitle,
      pdfBuffer,
      fileName,
      formData
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error sending PDF email:', error);
    return NextResponse.json(
      { error: 'Failed to send PDF email' },
      { status: 500 }
    );
  }
}