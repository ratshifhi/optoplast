# Oil & Water Trap Check Feature

## Overview
The Oil & Water Trap Check feature provides a comprehensive system for tracking daily oil and water trap inspections throughout the month. This form follows the F-02-03-08 Rev 0 format and allows users to manage daily check data across up to 27 days of the month.

## Features

### Form Management
- **Create New Checks**: Start new oil & water trap check records for different months
- **Edit Existing Checks**: Modify daily check data and details
- **View Checks**: Read-only view of completed check records
- **Delete Checks**: Remove check records (admin/manager only)

### Data Structure
- **Form Information**: Form number (F-02-03-08), revision (Rev 0), date, month
- **Daily Tracking**: Up to 27 days per month with daily check entries
- **Day Assignment**: Each entry assigned to a specific day of the week
- **Personnel Tracking**: "Checked By" field for each daily entry

### Daily Check Structure
- **Day of Week**: Monday through Friday selection for each entry
- **Daily Columns**: 27 columns representing days 1-27 of the month
- **Check Status**: Individual cells for marking completion (✓ or other indicators)
- **Checker Identification**: Initials or name of person who performed the check

### User Interface

#### List View
- **Desktop Table**: Comprehensive table with month, form number, date, days count, completion percentage, status, timestamps, and actions
- **Mobile Cards**: Responsive card layout for mobile devices
- **Search & Filter**: Search by month, date, or checker names; filter by status
- **Status Indicators**: Active/Inactive status with color coding
- **Completion Progress**: Visual progress bars showing overall completion percentage
- **Timestamps**: Creation and update times with recent update indicators

#### Form Modal
- **Header Section**: Form details, date selection, month specification
- **Daily Check Table**: Monthly grid with days of week and daily tracking columns
- **Day Management**: Add, remove, reorder daily entries
- **Week Day Selection**: Dropdown to choose Monday through Friday
- **Monthly Columns**: Dynamic columns based on selected month (up to 27 days)

### Data Management
- **LocalStorage**: Client-side data persistence
- **CRUD Operations**: Create, Read, Update, Delete functionality
- **Data Validation**: Required fields validation (date and month)
- **Error Handling**: Comprehensive error handling with user feedback
- **Data Migration**: Automatic timestamp addition for existing records

### Role-Based Access
- **All Users**: Can create, view, and edit their own check records
- **Admin/Manager**: Can delete any check records
- **User**: Cannot delete check records

### Technical Implementation
- **Service Layer**: `lib/oil-water-trap-service.ts` handles all data operations
- **Component**: `app/dashboard/oil-water-trap/page.tsx` provides the UI
- **TypeScript**: Fully typed with interfaces and error handling
- **Responsive Design**: Mobile-first responsive layout
- **Accessibility**: Proper ARIA labels and keyboard navigation

## Usage

### Creating a New Check Record
1. Click "New Check" button
2. Select date and specify month/year
3. Add daily entries for different days of the week
4. Fill in daily check data across the month
5. Add checker initials for each entry
6. Save the check record

### Managing Daily Entries
- **Add Day**: Click "Add Day" to create new daily check entries
- **Day of Week**: Select Monday through Friday for each entry
- **Reorder**: Use up/down arrows to reorder entries
- **Remove**: Use trash icon to delete entries
- **Daily Data**: Fill in checkmarks or status for each day of the month
- **Checker Info**: Add initials or name of person who performed checks

### Monthly Tracking
- **Dynamic Columns**: Automatically adjusts columns based on selected month
- **Day Range**: Supports up to 27 days per month
- **Completion Tracking**: Visual progress indicators for each entry
- **Overall Progress**: Combined completion percentage across all entries

### Viewing and Editing
- **View Mode**: Read-only display of all check record data
- **Edit Mode**: Modify any field including daily entries and check data
- **Search**: Find records by month, date, or checker names
- **Filter**: Show only Active or Inactive check records

## Data Structure

```typescript
type OilWaterTrapEntry = {
  dayOfWeek: string; // Monday, Tuesday, Wednesday, Thursday, Friday
  // Days 1-27 of the month
  day1: string;
  day2: string;
  day3: string;
  // ... up to day27
  day27: string;
  checkedBy: string;
};

type OilWaterTrapCheck = {
  id: string;
  formNumber: string; // F-02-03-08
  revision: string; // Rev 0
  date: string; // Date field
  month: string; // Current month/year
  entries: OilWaterTrapEntry[];
  status: 'Active' | 'Inactive';
  createdAt: string;
  updatedAt: string;
};
```

## Key Features

### Dynamic Month Handling
- **Automatic Day Calculation**: Determines correct number of days for selected month
- **Flexible Grid**: Adjusts table columns based on month length
- **Date Validation**: Ensures proper date selection and month specification

### Completion Tracking
- **Entry-Level Progress**: Individual completion percentage for each daily entry
- **Overall Progress**: Combined completion across all entries in the record
- **Visual Indicators**: Color-coded progress bars (green ≥80%, yellow ≥60%, red <60%)

### Efficient Data Entry
- **Pre-filled Templates**: Default day-of-week entries for quick setup
- **Bulk Operations**: Add multiple daily entries at once
- **Quick Navigation**: Easy movement between days and entries

## Integration
- **Navigation**: Added to dashboard navigation with Droplets icon
- **Role Access**: Available to all user roles (admin, manager, user)
- **Responsive**: Works on desktop, tablet, and mobile devices
- **Consistent**: Follows same patterns as other form features

## Future Enhancements
- Export to PDF/Excel functionality
- Print-friendly layouts with monthly calendar view
- Bulk operations for multiple check records
- Advanced filtering and sorting options
- Integration with maintenance management systems
- Automated reminders for daily checks
- Photo attachments for trap condition documentation
- Trend analysis and reporting across multiple months