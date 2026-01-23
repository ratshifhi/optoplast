# Overall Register Feature

## Overview
The Overall Register feature provides a comprehensive system for tracking staff member entry and exit times with signature verification. This form follows the F-05-01-09 specification and allows supervisors to maintain detailed records of staff movements.

## Form Details
- **Form Number**: F-05-01-09
- **Revision**: REV. 02
- **Date**: 06/10/25
- **Purpose**: Staff member time tracking and signature verification

## Key Features

### 1. Header Information
- **Date**: Date of the register (DD/MM/YY format)
- **Supervisor**: By: field for supervisor name (defaults to current user or "N.Patience")

### 2. Staff Member Entry Fields
Each staff member entry includes:
- **NAME**: Staff member's full name
- **DATE OUT**: Date and time when staff member left (datetime picker)
- **SIGNATURE (OUT)**: Signature field for exit verification
- **DATE IN**: Date and time when staff member returned (datetime picker)
- **SIGNATURE (IN)**: Signature field for entry verification

### 3. CRUD Operations
- **Create**: Add new overall registers
- **Read**: View existing registers with all staff entries
- **Update**: Edit existing registers and staff entries
- **Delete**: Remove registers (admin/manager only)

### 4. Dynamic Entry Management
- Add/remove staff member entries dynamically
- Reorder entries with up/down buttons
- Empty state handling for new registers

### 5. Data Validation
- Required fields: Date, Supervisor name
- Date format validation (DD/MM/YY)
- Datetime validation for entry/exit times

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
type OverallRegisterEntry = {
  name: string;
  dateOut: string;
  dateIn: string;
  signatureOut: string;
  signatureIn: string;
};

type OverallRegisterSheet = {
  id: string;
  formNumber: string; // F-05-01-09
  revision: string; // REV. 02
  date: string; // DATE 06/10/25
  byNPatience: string; // By: N.Patience
  entries: OverallRegisterEntry[];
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
- Added to dashboard navigation with UserCheck icon
- Available to all user roles (admin, manager, user)
- Follows consistent navigation patterns

## Usage Instructions

### Creating a New Register
1. Click "New Register" button
2. Fill in the date (DD/MM/YY format)
3. Supervisor name defaults to current user
4. Add staff members using "Add Staff Member" button
5. Fill in staff member details for each entry
6. Save the register

### Editing Existing Registers
1. Click "Edit" on any register in the list
2. Modify header information or staff entries
3. Add/remove staff entries as needed
4. Reorder entries using up/down arrows
5. Save changes

### Viewing Registers
1. Click "View" to see read-only version
2. All staff entries with data are displayed
3. Empty entries are filtered out in view mode
4. Timestamps and register ID are shown

### Managing Staff Entries
- **Add Staff Member**: Click "Add Staff Member" button to create new row
- **Remove Entry**: Click trash icon to delete row
- **Reorder**: Use up/down arrows to change entry order
- **Edit Fields**: Click in any field to modify data

## Data Fields Reference

### Header Fields
- **Date**: Required, format DD/MM/YY
- **Supervisor**: Required, defaults to current user

### Staff Entry Fields
- **Name**: Text input for staff member's full name
- **Date Out**: Datetime picker for exit time
- **Signature Out**: Text input for exit signature
- **Date In**: Datetime picker for return time
- **Signature In**: Text input for return signature

## Time Tracking Features

### Entry/Exit Logging
- Precise datetime tracking for staff movements
- Separate signature fields for verification
- Clear visual separation between out and in columns

### Signature Verification
- Digital signature capture capability
- Text-based signature fields for manual entry
- Dual signature requirement (in/out)

### Audit Trail
- Complete timestamp tracking for all entries
- Created/updated metadata for registers
- Recent update indicators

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
app/dashboard/overall-register/
├── page.tsx                    # Main component
lib/
├── overall-register-service.ts # Data service layer
app/dashboard/
├── layout.tsx                  # Updated navigation
```

## Security Considerations

### Data Protection
- Staff movement data stored locally
- No sensitive personal information exposed
- Secure session-based access control

### Access Control
- Role-based permissions for all operations
- Delete restrictions for non-management users
- Audit trail for all modifications

## Future Enhancements
- Export functionality (Excel/PDF)
- Advanced filtering and search capabilities
- Integration with HR systems
- Automated time calculation features
- Digital signature capture with stylus support
- Barcode/QR code scanning for staff identification
- Real-time notifications for extended absences
- Integration with access control systems
- Automated reporting and analytics
- Mobile app for field staff check-in/out