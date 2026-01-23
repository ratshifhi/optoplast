# Cleaning Record Feature

## Overview
The Cleaning Record feature provides a comprehensive system for tracking cleaning schedules across different areas and frequencies. This form follows the F-02-04-14 Rev 1 format and allows users to manage cleaning data across 3 weeks with daily tracking.

## Features

### Form Management
- **Create New Records**: Start new cleaning records for different periods
- **Edit Existing Records**: Modify cleaning data and schedules
- **View Records**: Read-only view of completed cleaning records
- **Delete Records**: Remove records (admin/manager only)

### Data Structure
- **Form Information**: Form number (F-02-04-14), revision (Rev 1), date
- **Personnel**: Supervisor (By K.Valentyn), cleaner name, cleaner initial, checked by
- **Cleaning Areas**: Multiple areas with different frequencies
- **Weekly Tracking**: 3-week grid for tracking cleaning completion

### Cleaning Areas and Frequencies

#### Assembly Area
- Toilets (x4) - DAILY
- Production Floors - DAILY
- Cloakroom - 2x PER WEEK
- Finished Good Stores - WEEKLY
- Raw Material Stores - WEEKLY
- Sub assembly Stores - WEEKLY
- Foilers - WEEKLY
- Workshop Area - WEEKLY
- Container Floor Inside - WEEKLY
- Container Outside - Monthly
- Offices - WEEKLY
- Container 2 - WEEKLY
- Mould shelving - MONTHLY
- Window Sills - EVERY 2 MONTHS

#### Machine Area
- Toilets (x3) - DAILY
- Production Floors - DAILY
- Machine cleaning - DAILY
- Regrind Room - WEEKLY
- Container Outside - Monthly
- Offices - WEEKLY
- Container 2 - WEEKLY
- Mould shelving - MONTHLY
- Window Sills - EVERY 2 MONTHS
- Workshop area - EVERY 2 WEEKS

### User Interface

#### List View
- **Desktop Table**: Comprehensive table with date, form number, supervisor, cleaner, areas count, completion percentage, status, timestamps, and actions
- **Mobile Cards**: Responsive card layout for mobile devices
- **Search & Filter**: Search by date, supervisor, cleaner, or area names; filter by status
- **Status Indicators**: Active/Inactive status with color coding
- **Completion Progress**: Visual progress bars showing cleaning completion percentage
- **Timestamps**: Creation and update times with recent update indicators

#### Form Modal
- **Header Section**: Form details, dates, supervisor, cleaner information
- **Cleaning Schedule Table**: 3-week grid with areas, frequencies, and daily tracking
- **Area Management**: Add, remove, reorder cleaning areas
- **Weekly Columns**: 15 columns for 3 weeks × 5 days (Mon-Fri)
- **Frequency Selection**: Input field for cleaning frequency (DAILY, WEEKLY, etc.)

### Data Management
- **LocalStorage**: Client-side data persistence
- **CRUD Operations**: Create, Read, Update, Delete functionality
- **Data Validation**: Required fields validation
- **Error Handling**: Comprehensive error handling with user feedback
- **Data Migration**: Automatic timestamp addition for existing records

### Role-Based Access
- **All Users**: Can create, view, and edit their own records
- **Admin/Manager**: Can delete any records
- **User**: Cannot delete records

### Technical Implementation
- **Service Layer**: `lib/cleaning-record-service.ts` handles all data operations
- **Component**: `app/dashboard/cleaning-record/page.tsx` provides the UI
- **TypeScript**: Fully typed with interfaces and error handling
- **Responsive Design**: Mobile-first responsive layout
- **Accessibility**: Proper ARIA labels and keyboard navigation

## Usage

### Creating a New Record
1. Click "New Record" button
2. Fill in date and supervisor information
3. Add cleaner name and initial
4. Add cleaning areas or use defaults
5. Fill in weekly cleaning data
6. Save the record

### Managing Cleaning Areas
- **Add Area**: Click "Add Area" to create new cleaning entries
- **Area Name**: Enter the specific area to be cleaned
- **Frequency**: Specify cleaning frequency (DAILY, WEEKLY, MONTHLY, etc.)
- **Reorder**: Use up/down arrows to reorder areas
- **Remove**: Use trash icon to delete areas
- **Weekly Data**: Fill in checkmarks or completion status for each day

### Tracking Progress
- **Completion Percentage**: Automatically calculated based on filled fields
- **Visual Progress**: Color-coded progress bars (green ≥80%, yellow ≥60%, red <60%)
- **Weekly Overview**: See completion status across all 3 weeks
- **Area-by-Area**: Track individual area completion

### Viewing and Editing
- **View Mode**: Read-only display of all record data
- **Edit Mode**: Modify any field including cleaning areas and schedules
- **Search**: Find records by date, supervisor, cleaner, or area names
- **Filter**: Show only Active or Inactive records

## Data Structure

```typescript
type CleaningRecordEntry = {
  area: string;
  frequency: string;
  // Week 1
  week1Mon: string;
  week1Tues: string;
  week1Wed: string;
  week1Thurs: string;
  week1Fri: string;
  // Week 2
  week2Mon: string;
  week2Tues: string;
  week2Wed: string;
  week2Thurs: string;
  week2Fri: string;
  // Week 3
  week3Mon: string;
  week3Tues: string;
  week3Wed: string;
  week3Thurs: string;
  week3Fri: string;
};

type CleaningRecord = {
  id: string;
  formNumber: string; // F-02-04-14
  revision: string; // Rev 1
  date: string; // DATE: 2026
  dateValue: string; // 10/1/2025
  byKValentyn: string; // By: K.Valentyn
  entries: CleaningRecordEntry[];
  cleanerName: string;
  cleanerInitial: string;
  checkedBy: string;
  status: 'Active' | 'Inactive';
  createdAt: string;
  updatedAt: string;
};
```

## Integration
- **Navigation**: Added to dashboard navigation with Brush icon
- **Role Access**: Available to all user roles (admin, manager, user)
- **Responsive**: Works on desktop, tablet, and mobile devices
- **Consistent**: Follows same patterns as other form features

## Future Enhancements
- Export to PDF/Excel functionality
- Print-friendly layouts
- Bulk operations for multiple records
- Advanced filtering and sorting options
- Integration with cleaning management systems
- Automated reminders based on frequency
- Photo attachments for cleaning verification