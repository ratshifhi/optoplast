# Klipdrift Product Line Register Feature

## Overview
The Klipdrift Product Line Register feature provides a comprehensive system for tracking cap, bag, and weight information for the Klipdrift product line. This form follows the F-03-01-06 specification and allows supervisors to maintain detailed records of batch processing, bag weights before and after gassing operations.

## Form Details
- **Form Number**: F-03-01-06
- **Revision**: Rev.0
- **Date**: 24/11/2025
- **Purpose**: Klipdrift product line batch and weight tracking

## Key Features

### 1. Header Information
- **Date**: Date of the register (DD/MM/YYYY format)
- **Supervisor**: By: field for supervisor name (defaults to current user or "K. Valentyn")

### 2. Product Line Entry Fields
Each product line entry includes:
- **Date and Time**: Precise datetime of the batch processing
- **Batch**: Batch identifier or number
- **Bag Number**: Individual bag identification number
- **Batch ID**: Unique batch identification code
- **Bag Weight Before Gassing**: Weight measurement before gassing process (kg)
- **Bag Weight after Gassing**: Weight measurement after gassing process (kg)
- **Weight Difference**: Automatically calculated difference (after - before)

### 3. CRUD Operations
- **Create**: Add new Klipdrift registers
- **Read**: View existing registers with all batch entries
- **Update**: Edit existing registers and batch entries
- **Delete**: Remove registers (admin/manager only)

### 4. Dynamic Entry Management
- Add/remove batch entries dynamically
- Reorder entries with up/down buttons
- Empty state handling for new registers

### 5. Weight Calculation Features
- Automatic weight difference calculation
- Color-coded weight differences (green for gain, red for loss)
- Precise decimal handling for weight measurements

### 6. Data Validation
- Required fields: Date, Supervisor name
- Date format validation (DD/MM/YYYY)
- Numeric validation for weight fields
- Datetime validation for batch processing times

### 7. Responsive Design
- Desktop table view with full column visibility
- Mobile card view for smaller screens
- Touch-friendly controls for mobile devices

### 8. Role-Based Access Control
- **Admin**: Full access (create, read, update, delete)
- **Manager**: Full access (create, read, update, delete)
- **User**: Limited access (create, read, update, no delete)

## Technical Implementation

### Data Structure
```typescript
type KlipdriftRegisterEntry = {
  dateTime: string;
  batch: string;
  bagNumber: string;
  batchId: string;
  bagWeightBeforeGassing: string;
  bagWeightAfterGassing: string;
};

type KlipdriftRegisterSheet = {
  id: string;
  formNumber: string; // F-03-01-06
  revision: string; // Rev.0
  date: string; // Date: 24/11/2025
  byKValentyn: string; // By: K. Valentyn
  entries: KlipdriftRegisterEntry[];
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
- Added to dashboard navigation with Scale icon
- Available to all user roles (admin, manager, user)
- Follows consistent navigation patterns

## Usage Instructions

### Creating a New Register
1. Click "New Register" button
2. Fill in the date (DD/MM/YYYY format)
3. Supervisor name defaults to current user
4. Add batch entries using "Add Entry" button
5. Fill in batch processing information for each entry
6. Weight differences are calculated automatically
7. Save the register

### Editing Existing Registers
1. Click "Edit" on any register in the list
2. Modify header information or batch entries
3. Add/remove entries as needed
4. Reorder entries using up/down arrows
5. Save changes

### Viewing Registers
1. Click "View" to see read-only version
2. All batch entries with data are displayed
3. Empty entries are filtered out in view mode
4. Weight differences are color-coded
5. Timestamps and register ID are shown

### Managing Batch Entries
- **Add Entry**: Click "Add Entry" button to create new row
- **Remove Entry**: Click trash icon to delete row
- **Reorder**: Use up/down arrows to change entry order
- **Edit Fields**: Click in any field to modify data

## Data Fields Reference

### Header Fields
- **Date**: Required, format DD/MM/YYYY
- **Supervisor**: Required, defaults to current user

### Batch Entry Fields
- **Date and Time**: Datetime picker for batch processing time
- **Batch**: Text input for batch identifier
- **Bag Number**: Text input for bag identification
- **Batch ID**: Text input for unique batch code
- **Bag Weight Before Gassing**: Numeric input with decimal precision (kg)
- **Bag Weight after Gassing**: Numeric input with decimal precision (kg)
- **Weight Difference**: Auto-calculated, color-coded display

## Weight Tracking Features

### Precision Measurements
- Decimal precision for accurate weight tracking
- Step increment of 0.01 kg for fine measurements
- Automatic calculation of weight differences

### Visual Indicators
- **Green**: Positive weight difference (weight gain)
- **Red**: Negative weight difference (weight loss)
- **Gray**: No difference or no data

### Quality Control
- Before/after gassing weight comparison
- Batch-level tracking for quality assurance
- Historical weight data for trend analysis

## Gassing Process Integration

### Pre-Gassing Data
- Initial bag weight recording
- Batch identification and tracking
- Datetime stamping for process timing

### Post-Gassing Data
- Final bag weight recording
- Weight difference calculation
- Process completion tracking

### Process Analytics
- Weight change patterns
- Batch performance metrics
- Quality control indicators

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
app/dashboard/klipdrift-register/
├── page.tsx                    # Main component
lib/
├── klipdrift-register-service.ts # Data service layer
app/dashboard/
├── layout.tsx                  # Updated navigation
```

## Quality Assurance Features

### Data Integrity
- Automatic weight difference calculations
- Validation for numeric weight fields
- Batch ID uniqueness tracking

### Process Monitoring
- Datetime tracking for all operations
- Weight change analysis
- Batch performance indicators

### Audit Trail
- Complete timestamp tracking for all entries
- Created/updated metadata for registers
- Recent update indicators

## Future Enhancements
- Export functionality (Excel/PDF)
- Advanced analytics and reporting
- Integration with weighing scales
- Automated weight capture via IoT devices
- Batch performance analytics
- Quality control alerts and notifications
- Integration with production planning systems
- Barcode scanning for batch identification
- Real-time weight monitoring
- Statistical process control charts
- Automated gassing process integration
- Mobile app for field operations
- Integration with ERP systems
- Advanced search and filtering capabilities