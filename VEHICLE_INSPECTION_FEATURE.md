# Vehicle Inspection & Wash Sheet Feature

## Overview
The Vehicle Inspection & Wash Sheet feature provides a comprehensive system for tracking monthly vehicle inspections and wash records. This form follows the F-02-03-04 Rev 1 format and allows users to manage vehicle inspection data across 12 months.

## Features

### Form Management
- **Create New Sheets**: Start new vehicle inspection sheets for different years
- **Edit Existing Sheets**: Modify inspection data and details
- **View Sheets**: Read-only view of completed inspection sheets
- **Delete Sheets**: Remove sheets (admin/manager only)

### Data Structure
- **Form Information**: Form number (F-02-03-04), revision (Rev 1), year
- **Personnel**: Supervisor (By K.Valentyn), completed by, wash completed by
- **Dates**: Completion dates for inspection and washing
- **Inspection Items**: Categorized EXTERIOR and INTERIOR inspection items
- **Monthly Tracking**: 12-month grid for tracking inspection status

### Inspection Categories

#### EXTERIOR Items (Default)
- Headlights
- Indicators
- Bumpers
- Doors work & lock
- Windscreen
- Wipers
- Windows
- Mirrors undamaged
- Rear lights
- Tint & appearance

#### INTERIOR Items (Default)
- Foot brake
- Hand brake
- Clutch
- Gear Box
- Mirror
- Steering wheel
- Horn working
- Instrumentation operation
- Instrumentation switches
- Seatbelts
- Seat covers
- Reverse/Fan
- Water level - wipers
- Water level - vehicle
- Battery

### User Interface

#### List View
- **Desktop Table**: Comprehensive table with year, form number, supervisor, items count, status, timestamps, and actions
- **Mobile Cards**: Responsive card layout for mobile devices
- **Search & Filter**: Search by year, supervisor, or inspection items; filter by status
- **Status Indicators**: Active/Inactive status with color coding
- **Timestamps**: Creation and update times with recent update indicators

#### Form Modal
- **Header Section**: Form details, year, supervisor information, completion dates
- **Inspection Table**: Monthly grid with EXTERIOR/INTERIOR categorization
- **Item Management**: Add, remove, reorder inspection items
- **Category Selection**: Dropdown to choose EXTERIOR or INTERIOR
- **Monthly Columns**: 12 columns for JAN through DEC tracking

### Data Management
- **LocalStorage**: Client-side data persistence
- **CRUD Operations**: Create, Read, Update, Delete functionality
- **Data Validation**: Required fields validation
- **Error Handling**: Comprehensive error handling with user feedback
- **Data Migration**: Automatic timestamp addition for existing records

### Role-Based Access
- **All Users**: Can create, view, and edit their own sheets
- **Admin/Manager**: Can delete any sheets
- **User**: Cannot delete sheets

### Technical Implementation
- **Service Layer**: `lib/vehicle-inspection-service.ts` handles all data operations
- **Component**: `app/dashboard/vehicle-inspection/page.tsx` provides the UI
- **TypeScript**: Fully typed with interfaces and error handling
- **Responsive Design**: Mobile-first responsive layout
- **Accessibility**: Proper ARIA labels and keyboard navigation

## Usage

### Creating a New Sheet
1. Click "New Sheet" button
2. Fill in year and supervisor information
3. Add completion dates if available
4. Add inspection items or use defaults
5. Fill in monthly inspection data
6. Save the sheet

### Managing Inspection Items
- **Add Item**: Click "Add Item" to create new inspection entries
- **Category**: Select EXTERIOR or INTERIOR for each item
- **Reorder**: Use up/down arrows to reorder items
- **Remove**: Use trash icon to delete items
- **Monthly Data**: Fill in checkmarks or status for each month

### Viewing and Editing
- **View Mode**: Read-only display of all sheet data
- **Edit Mode**: Modify any field including inspection items
- **Search**: Find sheets by year, supervisor, or inspection items
- **Filter**: Show only Active or Inactive sheets

## Data Structure

```typescript
type VehicleInspectionEntry = {
  category: 'EXTERIOR' | 'INTERIOR';
  item: string;
  jan: string;
  feb: string;
  march: string;
  april: string;
  may: string;
  june: string;
  july: string;
  aug: string;
  sept: string;
  oct: string;
  nov: string;
  dec: string;
};

type VehicleInspectionSheet = {
  id: string;
  formNumber: string; // F-02-03-04
  revision: string; // Rev 1
  year: string; // YEAR 2025
  byKValentyn: string; // By | By K.Valentyn 2025
  completedBy: string;
  completedDate: string;
  washCompletedBy: string;
  washCompletedDate: string;
  entries: VehicleInspectionEntry[];
  status: 'Active' | 'Inactive';
  createdAt: string;
  updatedAt: string;
};
```

## Integration
- **Navigation**: Added to dashboard navigation with Car icon
- **Role Access**: Available to all user roles (admin, manager, user)
- **Responsive**: Works on desktop, tablet, and mobile devices
- **Consistent**: Follows same patterns as other form features

## Future Enhancements
- Export to PDF/Excel functionality
- Print-friendly layouts
- Bulk operations for multiple sheets
- Advanced filtering and sorting options
- Integration with vehicle maintenance systems