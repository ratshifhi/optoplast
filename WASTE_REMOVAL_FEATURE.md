# FSMS Container Waste Removal Register Feature

## Overview
The FSMS Container Waste Removal Register feature allows users to create, manage, and track container waste removal data based on form F-02-03-13 (REV. 01).

## Features

### ✅ Register Management
- **Create New Registers**: Add new waste removal register forms
- **Edit Existing Registers**: Modify register details and entries
- **View Registers**: Read-only view of completed registers
- **Delete Registers**: Remove registers (admin/manager only)

### ✅ Waste Entry Management
- **Dynamic Entry Management**: Add/remove waste entries as needed
- **Comprehensive Fields**: Track all required waste removal data
- **Entry Reordering**: Move entries up/down for better organization
- **Data Validation**: Ensure required fields are completed

### ✅ Data Fields
Each waste removal entry includes:
- **Date**: Date of waste removal
- **Cap Reprints**: Number of cap reprints (numeric)
- **Cap Rejects**: Number of cap rejects (numeric)
- **Cork Rejects**: Number of cork rejects (numeric)
- **Daily Waste**: Daily waste amount (numeric)
- **Checked By**: Name of person who checked the waste

### ✅ User Interface
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Search & Filter**: Find registers by date, checker, or form number
- **Status Management**: Active/Inactive status tracking
- **Timestamps**: Created and updated timestamps with recent update indicators

### ✅ Role-Based Access
- **All Users**: Can create, view, and edit registers
- **Managers/Admins**: Can delete registers
- **Data Isolation**: Each user sees all registers (no user-specific filtering)

## Technical Implementation

### Data Storage
- **LocalStorage**: Client-side storage for development/demo
- **Firestore Ready**: Can be easily switched to Firestore for production
- **Data Service**: Abstracted service layer for easy backend switching

### Form Structure
Based on OPTOPLAST CC form F-02-03-13:
```
OPTOPLAST CC
FSMS Container Waste Removal Register
F-02-03-13 • REV. 01 • DATE 05-11-25
By: K. Valentyn
```

### Navigation
- Added to dashboard navigation as "Waste Removal"
- Uses Recycle icon
- Available to all user roles (admin, manager, user)

## Usage

### Creating a New Register
1. Navigate to "Waste Removal" in the dashboard
2. Click "New Register" button
3. Fill in the register date and registered by name
4. Click "Add Entry" to add waste removal entries
5. Fill in the required fields for each entry
6. Save the register

### Managing Entries
- **Add Entry**: Click "Add Entry" button to create new rows
- **Remove Entry**: Click the trash icon in the Actions column
- **Reorder Entries**: Use up/down arrows to reorder entries
- **Edit Fields**: Click in any field to edit (except in view mode)

### Viewing Registers
- **Table View**: Desktop users see a comprehensive table
- **Card View**: Mobile users see a card-based layout
- **Search**: Use the search box to find specific registers
- **Filter**: Filter by status (Active/Inactive)

### Data Validation
- **Required Fields**: Date and registered by name are required
- **Date Validation**: Cannot select future dates
- **Entry Validation**: Date field determines if entry has data
- **Form Validation**: Prevents saving incomplete forms
- **Numeric Fields**: Cap/cork rejects and daily waste accept numeric values

## File Structure
```
app/dashboard/waste-removal/
├── page.tsx                     # Main waste removal register page
lib/
├── waste-removal-service.ts     # Data service and types
app/dashboard/
├── layout.tsx                   # Updated navigation menu
```

## Data Model

### WasteRemovalEntry
```typescript
{
  date: string;           // Date of waste removal
  capReprints: string;    // Number of cap reprints
  capRejects: string;     // Number of cap rejects
  corkRejects: string;    // Number of cork rejects
  dailyWaste: string;     // Daily waste amount
  checkedBy: string;      // Name of checker
}
```

### WasteRemovalRegister
```typescript
{
  id: string;             // Unique identifier
  formNumber: string;     // F-02-03-13
  revision: string;       // REV. 01
  date: string;           // Register date
  registeredBy: string;   // By: K. Valentyn
  entries: WasteRemovalEntry[];
  status: 'Active' | 'Inactive';
  createdAt: string;      // Creation timestamp
  updatedAt: string;      // Last update timestamp
}
```

## Future Enhancements
- **PDF Export**: Generate PDF reports of waste removal registers
- **Email Notifications**: Send register reports via email
- **Batch Operations**: Bulk actions on multiple registers
- **Advanced Search**: Filter by date ranges, checkers, etc.
- **Audit Trail**: Track changes and modifications
- **File Attachments**: Attach photos or documents to registers
- **Waste Analytics**: Charts and graphs for waste tracking
- **Automated Calculations**: Sum totals for waste amounts

## Integration
The waste removal register feature integrates seamlessly with the existing application:
- Uses the same authentication and role system
- Follows the same UI/UX patterns as other forms
- Shares common components and utilities
- Maintains consistent responsive design
- Compatible with existing data export/import utilities

## Form Fields Mapping
Based on the original form F-02-03-13:

| Form Column | Field Name | Type | Description |
|-------------|------------|------|-------------|
| DATE: | date | date | Date of waste removal |
| CAP REPRINTS | capReprints | number | Number of cap reprints |
| CAP REJECTS | capRejects | number | Number of cap rejects |
| CORK REJECTS | corkRejects | number | Number of cork rejects |
| DAILY WASTE | dailyWaste | number | Daily waste amount |
| CHECKED BY: | checkedBy | text | Name of person who checked |

## Validation Rules
- **Date**: Required, cannot be in the future
- **Registered By**: Required field
- **Numeric Fields**: Accept numeric input for waste quantities
- **Entry Validation**: At least one field must be filled to save entry
- **Form Validation**: Prevents saving empty or invalid forms