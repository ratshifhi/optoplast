# Delivery Notes Feature

## Overview
The Delivery Notes feature provides a comprehensive system for managing product deliveries from creation to completion. This system handles customer information, delivery details, item tracking, pricing, and delivery confirmation with digital signatures and status tracking.

## Features

### Form Management
- **Create New Delivery Notes**: Generate delivery notes with automatic numbering
- **Edit Existing Notes**: Modify delivery details, items, and status
- **View Notes**: Read-only view of completed delivery notes
- **Delete Notes**: Remove delivery notes (admin/manager only)

### Data Structure
- **Delivery Information**: Auto-generated delivery note numbers, dates, delivery scheduling
- **Customer Details**: Name, code, contact information, email
- **Delivery Address**: Full address details with special instructions
- **Items Management**: Product details, quantities, pricing, batch numbers, expiry dates
- **Financial Tracking**: Automatic calculation of subtotals, VAT, and totals
- **Status Tracking**: Delivery status from pending to completion
- **Signatures**: Digital signature capture for delivery confirmation

### Delivery Note Structure

#### Header Information
- **Delivery Note Number**: Auto-generated (DN240101-001 format)
- **Date**: Creation date
- **Delivery Date & Time**: Scheduled delivery
- **Delivery Status**: Pending, In Transit, Delivered, Failed, Cancelled

#### Customer Information
- **Customer Name**: Primary contact name
- **Customer Code**: Unique customer identifier
- **Contact Number**: Phone number
- **Email Address**: Customer email

#### Delivery Details
- **Delivery Address**: Street address, city, postal code
- **Delivery Method**: Standard, Express, Pickup, Same Day, Scheduled
- **Driver Information**: Driver name and vehicle number
- **Special Instructions**: Delivery-specific notes

#### Items Management
- **Product Code**: Unique product identifier
- **Product Name**: Product description
- **Description**: Additional product details
- **Quantity & Unit**: Amount and unit of measurement
- **Batch Number**: Product batch tracking
- **Expiry Date**: Product expiration
- **Pricing**: Unit price and calculated totals

### User Interface

#### List View
- **Desktop Table**: Comprehensive table with delivery note number, customer, delivery date, items count, total amount, delivery status, and actions
- **Mobile Cards**: Responsive card layout for mobile devices
- **Dual Filtering**: Filter by both record status (Active/Inactive) and delivery status
- **Search Functionality**: Search by delivery note number, customer, driver, vehicle, or product details
- **Status Indicators**: Color-coded delivery status badges
- **Currency Formatting**: Proper ZAR currency display

#### Form Modal
- **Multi-Section Layout**: Organized sections for different information types
- **Dynamic Items Table**: Add, remove, and reorder delivery items
- **Automatic Calculations**: Real-time total calculations as items are modified
- **Validation**: Required field validation and error display
- **Responsive Design**: Works on all device sizes

### Financial Management
- **Automatic Calculations**: Real-time calculation of item totals
- **VAT Handling**: 15% VAT calculation and display
- **Currency Formatting**: South African Rand (ZAR) formatting
- **Subtotal Tracking**: Clear breakdown of costs

### Status Management
- **Delivery Statuses**:
  - **Pending**: Delivery note created, awaiting dispatch
  - **In Transit**: Items are being delivered
  - **Delivered**: Successfully delivered and confirmed
  - **Failed**: Delivery attempt unsuccessful
  - **Cancelled**: Delivery cancelled

### Data Management
- **LocalStorage**: Client-side data persistence
- **CRUD Operations**: Create, Read, Update, Delete functionality
- **Data Validation**: Comprehensive validation for required fields
- **Error Handling**: User-friendly error messages and recovery
- **Auto-numbering**: Automatic delivery note number generation

### Role-Based Access
- **All Users**: Can create, view, and edit delivery notes
- **Admin/Manager**: Can delete delivery notes
- **User**: Cannot delete delivery notes

### Technical Implementation
- **Service Layer**: `lib/delivery-note-service.ts` handles all data operations
- **Component**: `app/dashboard/delivery-notes/page.tsx` provides the UI
- **TypeScript**: Fully typed with comprehensive interfaces
- **Responsive Design**: Mobile-first responsive layout
- **Accessibility**: Proper ARIA labels and keyboard navigation

## Usage

### Creating a New Delivery Note
1. Click "New Delivery Note" button
2. Fill in delivery note information (auto-generated number)
3. Enter customer details and contact information
4. Specify delivery address and method
5. Add delivery items with quantities and pricing
6. Review calculated totals
7. Save the delivery note

### Managing Delivery Items
- **Add Item**: Click "Add Item" to create new product entries
- **Product Details**: Enter product code, name, and description
- **Quantities**: Specify quantity and unit of measurement
- **Batch Tracking**: Add batch numbers and expiry dates
- **Pricing**: Enter unit prices for automatic total calculation
- **Reorder**: Use up/down arrows to reorder items
- **Remove**: Use trash icon to delete items

### Delivery Tracking
- **Status Updates**: Change delivery status as delivery progresses
- **Driver Assignment**: Assign driver and vehicle information
- **Delivery Confirmation**: Record delivery completion details
- **Signature Capture**: Digital signature fields for confirmation

### Financial Overview
- **Item Totals**: Automatic calculation of quantity × unit price
- **Subtotal**: Sum of all item totals
- **VAT Calculation**: 15% VAT on subtotal
- **Grand Total**: Subtotal + VAT for final amount

## Data Structure

```typescript
type DeliveryNoteItem = {
  productCode: string;
  productName: string;
  description: string;
  quantity: number;
  unit: string;
  batchNumber: string;
  expiryDate: string;
  unitPrice: number;
  totalPrice: number;
};

type DeliveryNote = {
  id: string;
  deliveryNoteNumber: string;
  date: string;
  deliveryDate: string;
  deliveryTime: string;
  customerName: string;
  customerCode: string;
  customerContact: string;
  customerEmail: string;
  deliveryAddress: string;
  deliveryCity: string;
  deliveryPostalCode: string;
  deliveryInstructions: string;
  driverName: string;
  vehicleNumber: string;
  deliveryMethod: string;
  items: DeliveryNoteItem[];
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  customerSignature: string;
  driverSignature: string;
  deliveredBy: string;
  receivedBy: string;
  deliveryStatus: 'Pending' | 'In Transit' | 'Delivered' | 'Failed' | 'Cancelled';
  notes: string;
  internalNotes: string;
  status: 'Active' | 'Inactive';
  createdAt: string;
  updatedAt: string;
};
```

## Key Features

### Automatic Number Generation
- **Format**: DN + YYMMDD + sequential number (DN240101-001)
- **Uniqueness**: Ensures no duplicate delivery note numbers
- **Date-based**: Incorporates creation date for easy identification

### Comprehensive Item Management
- **Product Tracking**: Full product information with codes and descriptions
- **Batch Management**: Track product batches and expiry dates
- **Unit Flexibility**: Support for various units (bottles, cases, liters, etc.)
- **Price Calculation**: Automatic total calculation with VAT

### Delivery Workflow
- **Planning**: Schedule deliveries with specific dates and times
- **Assignment**: Assign drivers and vehicles
- **Tracking**: Monitor delivery status throughout the process
- **Confirmation**: Capture delivery confirmation and signatures

## Integration
- **Navigation**: Added to dashboard navigation with Truck icon
- **Role Access**: Available to all user roles (admin, manager, user)
- **Responsive**: Works on desktop, tablet, and mobile devices
- **Consistent**: Follows same patterns as other business forms

## Future Enhancements
- PDF generation for printable delivery notes
- Email delivery note to customers
- Barcode/QR code generation for tracking
- GPS tracking integration for real-time delivery updates
- Customer portal for delivery status checking
- Integration with inventory management systems
- Automated delivery scheduling and route optimization
- Photo capture for delivery proof
- Electronic signature capture with touch/stylus support