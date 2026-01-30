import { NextRequest, NextResponse } from 'next/server';
import { EmailService } from '@/lib/email-service';
import { PDFService } from '@/lib/pdf-service';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      email, 
      formType, 
      formData, 
      formTitle,
      recordType,
      recordData,
      recordId
    } = body;

    // Handle both old and new patterns
    const finalFormType = formType || recordType;
    const finalFormData = formData || recordData;
    const finalFormTitle = formTitle || getFormTitleFromType(finalFormType);

    if (!email || !finalFormType || !finalFormData) {
      console.error('Missing required fields:', { email, finalFormType, finalFormData });
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    console.log('Generating PDF for:', finalFormType, 'with title:', finalFormTitle);

    // Generate PDF
    const pdfBuffer = PDFService.generateFormPDF(finalFormType, finalFormData);
    
    // Create filename
    const date = finalFormData.date || finalFormData.dateValue || new Date().toISOString().split('T')[0];
    const identifier = finalFormData.machineNumber || 
                      finalFormData.customerName || 
                      finalFormData.deliveryNoteNumber || 
                      finalFormData.formNumber ||
                      recordId ||
                      'form';
    const fileName = `${finalFormTitle.replace(/\s+/g, '_')}_${date}_${identifier}.pdf`;

    console.log('Sending email to:', email, 'with filename:', fileName);

    // Send email with PDF attachment
    await EmailService.sendFormPDFEmail(
      email,
      finalFormTitle,
      pdfBuffer,
      fileName,
      finalFormData
    );

    console.log('PDF email sent successfully');
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error sending PDF email:', error);
    return NextResponse.json(
      { error: 'Failed to send PDF email', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// Helper function to get form title from type
function getFormTitleFromType(formType: string): string {
  const titleMap: Record<string, string> = {
    'cleaning-record': 'Cleaning Record',
    'oil-water-trap': 'Oil & Water Trap Check',
    'container-cleaning': 'Container Cleaning Register',
    'cork-received': 'Cork Received Sheet',
    'daily-logging': 'Daily Logging in FSMS Container',
    'klipdrift-register': 'Klipdrift Product Line Register',
    'overall-register': 'Overall Register',
    'delivery-notes': 'Delivery Notes',
    'waste-removal': 'Waste Removal Register',
    'vehicle-inspection': 'Vehicle Inspection & Wash Sheet',
    'supplier-inspection': 'Supplier Incoming Inspection',
    'machine-production': 'Machine Production Sheet'
  };
  
  return titleMap[formType] || 'Form Report';
}