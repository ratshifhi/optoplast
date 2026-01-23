# Daily Container Cleaning & Check Register Feature

## Overview
The Daily Container Cleaning & Check Register feature provides a comprehensive system for tracking daily cleaning tasks and quality checks in container operations. This form follows the F-05-01-01 specification and allows supervisors to maintain detailed records of cleaning activities with AM/PM task completion tracking.

## Form Details
- **Form Number**: F-05-01-01
- **Revision**: REV. 05
- **Date**: 02/12/24
- **Purpose**: Daily container cleaning and quality check tracking
- **Special Note**: Daily surface wiping is done only using SANI-TOUCH wipes

## Key Features

### 1. Header Information
- **Date**: Date of the register (DD/MM/YY format)
- **Supervisor**: By: field for supervisor name (defaults to current user or "G Hector")
- **Checked By**: Quality checker name
- **Checked Date**: Date of quality check verification

### 2. Daily Cleaning Tasks
Each daily entry includes comprehensive AM and PM task checklists:

#### AM Tasks (Morning)
- **Labels on containers & bags (AM)**: Checkbox for label verification
- **Table Surfaces (AM)**: Checkbox for surface cleaning
- **Clean "C" Smok (AM)**: Checkbox for smoking area cleaning
- **Clean containers (AM)**: Checkbox for container cleaning
- **Blade received undamaged (AM)**: Checkbox for blade condition check

#### PM Tasks (Evening)
- **Boards back + front (PM)**: Checkbox for board cleaning
- **Gun handle (PM)**: Checkbox for gun handle cleaning
- **Jigs cleaned (PM)**: Checkbox for jig cleaning
- **Blade returned undamaged (PM)**: Checkbox for blade return condition

### 3. Progress Tracking
- **Completion Percentage**: Automatic calculation of task completion
- **Visual Progress Bars**: Color-coded progress indicators
- **Signature Field**: Digital signature for verification

### 4. CRUD Operations
- **Create**: Add new container cleaning registers
- **Read**: View existing registers with all daily entries
- **Update**: Edit existing registers and cleaning entries
- **Delete**: Remove registers (admin/manager only)

### 5. Dynamic Entry Management
- Add/remove daily cleaning entries
- Reorder entries with up/down buttons
- Empty state handling for new registers

### 6. Data Validation
- Required fields: Date, Supervisor name
- Date format validation (DD/MM/YY)
- Checkbox validation for task completion

### 7. Responsive Design
- Desktop table view with full task visibility
- Mobile card view for smaller screens
- Touch-friendly checkbox controls

### 8. Role-Based Access Control
- **Admin**: Full access (create, read, update, delete)
- **Manager**: Full access (create, read, update, delete)
- **User**: Limited access (create, read, update, no delete)

## Technical Implementation

### Data Structure
```typescript
type ContainerCleaningEntry = {
  date: string;
  amLabelsContainersBags: boolean;
  amTableSurfaces: boolean;
  amCleanCSmok: boolean;
  amCleanContainers: boolean;
  amBladeReceivedUndamaged: boolean;
  pmBoardsBackFront: boolean;
  pmGunHandle: boolean;
  pmJigsCleaned: boolean;
  pmBladeReturnedUndamaged: boolean;
  signature: string;
};

type ContainerCleaningSheet = {
  id: string;
  formNumber: string; // F-05-01-01
  revision: string; // REV. 05
  date: string; // DATE 02/12/24
  byGHector: string; // By: G Hector
  checkedBy: string;
  checkedDate: string;
  entries: ContainerCleaningEntry[];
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
- Added to dashboard navigation with Sparkles icon
- Available to all user roles (admin, manager, user)
- Follows consistent navigation patterns

## Usage Instructions

### Creating a New Register
1. Click "New Register" button
2. Fill in the date (DD/MM/YY format)
3. Supervisor name defaults to current user
4. Add daily entries using "Add Day" button
5. Check off completed cleaning tasks for each day
6. Add signatures for verification
7. Save the register

### Editing Existing Registers
1. Click "Edit" on any register in the list
2. Modify header information or daily entries
3. Add/remove daily entries as needed
4. Update task completion checkboxes
5. Reorder entries using up/down arrows
6. Save changes

### Viewing Registers
1. Click "View" to see read-only version
2. All daily entries with data are displayed
3. Empty entries are filtered out in view mode
4. Progress bars show completion percentages
5. Timestamps and register ID are shown

### Managing Daily Entries
- **Add Day**: Click "Add Day" button to create new daily entry
- **Remove Entry**: Click trash icon to delete day
- **Reorder**: Use up/down arrows to change entry order
- **Task Completion**: Check/uncheck boxes for task completion

## Data Fields Reference

### Header Fields
- **Date**: Required, format DD/MM/YY
- **Supervisor**: Required, defaults to current user
- **Checked By**: Optional, quality checker name
- **Checked Date**: Optional, date picker for verification

### Daily Entry Fields
- **Date**: Date picker for specific day
- **AM Tasks**: 5 checkbox items for morning cleaning tasks
- **PM Tasks**: 4 checkbox items for evening cleaning tasks
- **Signature**: Text input for verification signature

## Progress Tracking Features

### Completion Calculation
- Automatic percentage calculation based on completed tasks
- 9 total tasks per day (5 AM + 4 PM)
- Real-time progress updates as tasks are completed

### Visual Indicators
- **Green**: 80-100% completion (excellent)
- **Yellow**: 60-79% completion (good)
- **Red**: 0-59% completion (needs attention)
- **Check Circle**: 100% completion indicator

### Quality Metrics
- Average completion percentage across all entries
- Individual day completion tracking
- Progress bar visualization in both desktop and mobile views

## Cleaning Standards Integration

### SANI-TOUCH Compliance
- Prominent display of SANI-TOUCH wipe requirement
- Standardized cleaning procedures
- Quality assurance through checkbox verification

### Task Categories
- **Surface Cleaning**: Tables, containers, labels
- **Equipment Maintenance**: Blades, guns, jigs, boards
- **Quality Checks**: Damage inspection, condition verification

### Verification Process
- Digital signature capture
- Quality checker approval
- Date-stamped verification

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
app/dashboard/container-cleaning/
├── page.tsx                    # Main component
lib/
├── container-cleaning-service.ts # Data service layer
app/dashboard/
├── layout.tsx                  # Updated navigation
```

## Quality Assurance Features

### Task Verification
- Checkbox-based task completion tracking
- Signature verification for accountability
- Date-stamped entries for audit trail

### Progress Monitoring
- Real-time completion percentage calculation
- Visual progress indicators
- Completion status tracking

### Compliance Tracking
- SANI-TOUCH wipe usage compliance
- Standardized cleaning procedure adherence
- Quality check verification

## Future Enhancements
- Export functionality (Excel/PDF)
- Advanced analytics and reporting
- Integration with cleaning supply inventory
- Automated task scheduling and reminders
- Photo capture for cleaning verification
- Barcode scanning for cleaning supplies
- Integration with maintenance management systems
- Real-time notifications for missed tasks
- Mobile app for field cleaning operations
- IoT sensor integration for automated verification
- Advanced reporting and trend analysis
- Integration with quality management systems
- Automated compliance reporting
- Digital signature capture with stylus support