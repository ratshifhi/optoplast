# Cork Received Sheet Feature

## Overview
The Cork Received Sheet feature allows users to create, manage, and track cork deliveries and processing based on form F-03-01-17 (REV. 02).

## Features

### ✅ Sheet Management
- **Create New Sheets**: Add new cork received sheet forms
- **Edit Existing Sheets**: Modify sheet details and entries
- **View Sheets**: Read-only view of completed sheets
- **Delete Sheets**: Remove sheets (admin/manager only)

### ✅ Cork Entry Management
- **Dynamic Entry Management**: Add/remove cork entries as needed
- **Comprehensive Fields**: Track all required cork processing data
- **Entry Reordering**: Move entries up/down for better organization
- **Data Validation**: Ensure required fields are completed

### ✅ Data Fields
Each cork received entry includes:
- **Date**: Date of cork receipt/processing
- **Cork Grade**: Grade/type of cork received
- **Supplier**: Supplier company name
- **Batch # Allocated**: Allocated batch number
- **Bag Weight**: Weight of cork bag (numeric)
- **Qty Glued**: Quantity glued (numeric)
- **Rejects**: Number of rejects (numeric)
- **Good Overs**: Number of good overs (numeric)
- **Gluers**: Gluer information/names

### ✅ User Interface
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Search & Filter**: Find sheets by date, supplier, or receiver
- **Status Management**: Active/Inactive status tracking
- **Timestamps**: Created and updated timestamps with recent update indicators

### ✅ Role-Based Access
- **All Users**: Can create, view, and edit sheets
- **Managers/Admins**: Can delete sheets
- **Data Isolation**: Each user sees all sheets (no user-specific filtering)

## Technical Implementation

### Data Storage
- **LocalStorage**: Client-side storage for development/demo
- **Firestore Ready**: Can be easily switched to Firestore for production
- **Data Service**: Abstracted service layer for easy backend switching

### Form Structure
Based on OPTOPLAST CC form F-03-01-17:
```
OPTOPLAST CC
CORK RECEIVED SHEET
F-03-01-17 • REV. 02 • DATE 08/08/19
By: G. Toerien
```

### Navigation
- Added to dashboard navigation as "Cork Received"
- Uses Package icon
- Available to all user roles (admin, manager, user)

## Usage

### Creating a New Sheet
1. Navigate to "Cork Received" in the dashboard
2. Click "New Sheet" button
3. Fill in the sheet date and received by name
4. Click "Add Entry" to add cork processing entries
5. Fill in the required fields for each entry
6. Save the sheet

### Managing Entries
- **Add Entry**: Click "Add Entry" button to create new rows
- **Remove Entry**: Click the trash icon in the Actions column
- **Reorder Entries**: Use up/down arrows to reorder entries
- **Edit Fields**: Click in any field to edit (except in view mode)

### Viewing Sheets
- **Table View**: Desktop users see a comprehensive table
- **Card View**: Mobile users see a card-based layout
- **Search**: Use the search box to find specific sheets
- **Filter**: Filter by status (Active/Inactive)

### Data Validation
- **Required Fields**: Date and received by name are required
- **Date Validation**: Cannot select future dates
- **Entry Validation**: Date field determines if entry has data
- **Form Validation**: Prevents saving incomplete forms
- **Numeric Fields**: Weight, quantities accept numeric values

## File Structure
```
app/dashboard/cork-received/
├── page.tsx                     # Main cork received sheet page
lib/
├── cork-received-service.ts     # Data service and types
app/dashboard/
├── layout.tsx                   # Updated navigation menu
```

## Data Model

### CorkReceivedEntry
```typescript
{
  date: string;           // Date of cork receipt/processing
  corkGrade: string;      // Grade/type of cork
  supplier: string;       // Supplier company name
  batchAllocated: string; // Allocated batch number
  bagWeight: string;      // Weight of cork bag
  qtyGlued: string;       // Quantity glued
  rejects: string;        // Number of rejects
  goodOvers: string;      // Number of good overs
  gluers: string;         // Gluer information
}
```

### CorkReceivedSheet
```typescript
{
  id: string;             // Unique identifier
  formNumber: string;     // F-03-01-17
  revision: string;       // REV. 02
  date: string;           // Sheet date
  receivedBy: string;     // By: G. Toerien
  entries: CorkReceivedEntry[];
  status: 'Active' | 'Inactive';
  createdAt: string;      // Creation timestamp
  updatedAt: string;      // Last update timestamp
}
```

## Future Enhancements
- **PDF Export**: Generate PDF reports of cork received sheets
- **Email Notifications**: Send sheet reports via email
- **Batch Operations**: Bulk actions on multiple sheets
- **Advanced Search**: Filter by date ranges, suppliers, etc.
- **Audit Trail**: Track changes and modifications
- **File Attachments**: Attach photos or documents to sheets
- **Cork Analytics**: Charts and graphs for cork processing tracking
- **Automated Calculations**: Sum totals for quantities and weights
- **Supplier Management**: Link to supplier database
- **Batch Tracking**: Advanced batch number tracking and history

## Integration
The cork received sheet feature integrates seamlessly with the existing application:
- Uses the same authentication and role system
- Follows the same UI/UX patterns as other forms
- Shares common components and utilities
- Maintains consistent responsive design
- Compatible with existing data export/import utilities

## Form Fields Mapping
Based on the original form F-03-01-17:

| Form Column | Field Name | Type | Description |
|-------------|------------|------|-------------|
| DATE | date | date | Date of cork receipt/processing |
| CORK GRADE | corkGrade | text | Grade/type of cork received |
| SUPPLIER | supplier | text | Supplier company name |
| BATCH # ALLOCATED | batchAllocated | text | Allocated batch number |
| BAG WEIGHT | bagWeight | number | Weight of cork bag |
| QTY GLUED | qtyGlued | number | Quantity glued |
| REJECTS | rejects | number | Number of rejects |
| GOOD OVERS | goodOvers | number | Number of good overs |
| GLUERS | gluers | text | Gluer information/names |

## Validation Rules
- **Date**: Required, cannot be in the future
- **Received By**: Required field
- **Numeric Fields**: Accept numeric input for weights and quantities
- **Entry Validation**: At least one field must be filled to save entry
- **Form Validation**: Prevents saving empty or invalid forms

## Business Logic
- **Cork Processing Tracking**: Monitor cork from receipt to processing
- **Quality Control**: Track rejects and good overs for quality analysis
- **Supplier Performance**: Monitor supplier delivery patterns
- **Batch Management**: Track batch allocations and processing
- **Production Planning**: Use data for production scheduling

## Reporting Capabilities
The cork received data can be used for:
- **Daily Cork Reports**: Track daily cork receipts and processing
- **Supplier Analysis**: Analyze supplier performance and quality
- **Quality Metrics**: Monitor reject rates and good over percentages
- **Batch Tracking**: Follow batch processing through the system
- **Inventory Management**: Track cork inventory levels and usage