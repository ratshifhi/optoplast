# Daily Logging in FSMS Container Feature

## Overview
The Daily Logging in FSMS Container feature provides a comprehensive system for tracking daily operations within the FSMS (Food Safety Management System) container. This form follows the F-05-01-14 specification and allows users to log various daily activities and checks.

## Form Details
- **Form Number**: F-05-01-14
- **Revision**: REV 03
- **Date**: 27/03/23
- **Purpose**: Daily logging of FSMS container operations

## Key Features

### 1. Header Information
- **Month**: FOR MONTH (MM/YY) - Format: MM/YY (e.g., 03/23)
- **Supervisor**: BY: field for supervisor name (defaults to current user or "G Hector")

### 2. Daily Entry Fields
Each daily entry includes:
- **DATE**: Date of the logging entry
- **Blades Issued (undamaged)**: Count of undamaged blades issued
- **Blades returned (undamaged)**: Count of undamaged blades returned
- **AM Temp**: Morning temperature reading
- **PM Temp**: Afternoon temperature reading
- **Any pest sightings?**: Yes/No dropdown for pest sightings
- **Glue Guns and Jigs operational?**: Yes/No dropdown for equipment status
- **Any lost dressings?**: Yes/No dropdown for lost dressings
- **All components stored properly?**: Yes/No dropdown for storage compliance
- **Recorded By**: Name of person recording the entry

### 3. CRUD Operations
- **Create**: Add new daily logging sheets
- **Read**: View existing sheets with all entries
- **Update**: Edit existing sheets and entries
- **Delete**: Remove sheets (admin/manager only)

### 4. Dynamic Entry Management
- Add/remove entries dynamically
- Reorder entries with up/down buttons
- Empty state handling for new sheets

### 5. Data Validation
- Required fields: Month, Supervisor name
- Date validation (no future dates)
- Proper format validation for month field

### 6. Responsive Design
- Desktop table view with full column visibility
- Mobile card view for smaller screens
- Touch-friendly controls for mobile devices

### 7. Role-Based Access Control
- **Admin**: Full access (create, read, update, delete)
- **Manager**: Full access (create, read, update, delete)
- **User**: Limited access (create, read, update, no delete)

## Technical Implementation

### Data Structure
```typescript
type DailyLoggingEntry = {
  date: string;
  bladesIssued: string;
  bladesReturned: string;
  amTemp: string;
  pmTemp: string;
  anyPestSightings: string;
  glueGunsOperational: string;
  anyLostDressings: string;
  allComponentsStored: string;
  recordedBy: string;
};

type DailyLoggingSheet = {
  id: string;
  formNumber: string; // F-05-01-14
  revision: string; // REV 03
  date: string; // DATE 27/03/23
  month: string; // FOR MONTH (MM/YY)
  byGHector: string; // BY: G Hector
  entries: DailyLoggingEntry[];
  status: 'Active' | 'Inactive';
  createdAt: string;
  updatedAt: string;
};
```

### Storage
- Uses localStorage for data persistence
- Automatic data migration for existing records
- Error handling for storage unavailability

### Navigation
- Added to dashboard navigation with ClipboardList icon
- Available to all user roles (admin, manager, user)
- Follows consistent navigation patterns

## Usage Instructions

### Creating a New Sheet
1. Click "New Sheet" button
2. Fill in the month (MM/YY format)
3. Supervisor name defaults to current user
4. Add entries using "Add Entry" button
5. Fill in daily logging information for each entry
6. Save the sheet

### Editing Existing Sheets
1. Click "Edit" on any sheet in the list
2. Modify header information or entries
3. Add/remove entries as needed
4. Reorder entries using up/down arrows
5. Save changes

### Viewing Sheets
1. Click "View" to see read-only version
2. All entries with data are displayed
3. Empty entries are filtered out in view mode
4. Timestamps and sheet ID are shown

### Managing Entries
- **Add Entry**: Click "Add Entry" button to create new row
- **Remove Entry**: Click trash icon to delete row
- **Reorder**: Use up/down arrows to change entry order
- **Edit Fields**: Click in any field to modify data

## Data Fields Reference

### Header Fields
- **Month**: Required, format MM/YY
- **Supervisor**: Required, defaults to current user

### Entry Fields
- **Date**: Date picker for entry date
- **Blades Issued**: Numeric input for blade count
- **Blades Returned**: Numeric input for returned blade count
- **AM Temp**: Text input for morning temperature
- **PM Temp**: Text input for afternoon temperature
- **Pest Sightings**: Dropdown (Yes/No)
- **Glue Guns Operational**: Dropdown (Yes/No)
- **Lost Dressings**: Dropdown (Yes/No)
- **Components Stored**: Dropdown (Yes/No)
- **Recorded By**: Text input for recorder name

## Integration Points

### Authentication
- Integrates with NextAuth for user session management
- Role-based access control through auth-utils

### Navigation
- Added to dashboard layout navigation
- Consistent with other form pages

### Styling
- Uses Tailwind CSS for responsive design
- Consistent with application design system
- Lucide React icons for UI elements

## File Structure
```
app/dashboard/daily-logging/
├── page.tsx                    # Main component
lib/
├── daily-logging-service.ts    # Data service layer
app/dashboard/
├── layout.tsx                  # Updated navigation
```

## Future Enhancements
- Export functionality (Excel/PDF)
- Advanced filtering and search
- Data analytics and reporting
- Integration with other FSMS systems
- Automated temperature monitoring integration
- Barcode scanning for blade tracking