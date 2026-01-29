// Delivery Note Data Service
// Similar structure to other form services

export type DeliveryNoteItem = {
  productCode: string;
  productName: string;
  description: string;
  quantity: number;
  unit: string; // e.g., "bottles", "cases", "liters"
  batchNumber: string;
  expiryDate: string;
  unitPrice: number;
  totalPrice: number;
};

export type DeliveryNote = {
  id: string;
  deliveryNoteNumber: string;
  date: string;
  deliveryDate: string;
  deliveryTime: string;
  
  // Customer Information
  customerName: string;
  customerCode: string;
  customerContact: string;
  customerEmail: string;
  
  // Delivery Address
  deliveryAddress: string;
  deliveryCity: string;
  deliveryPostalCode: string;
  deliveryInstructions: string;
  
  // Delivery Details
  driverName: string;
  vehicleNumber: string;
  deliveryMethod: string; // "Standard", "Express", "Pickup"
  
  // Items
  items: DeliveryNoteItem[];
  
  // Totals
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  
  // Signatures and Confirmation
  customerSignature: string;
  driverSignature: string;
  deliveredBy: string;
  receivedBy: string;
  deliveryStatus: 'Pending' | 'In Transit' | 'Delivered' | 'Failed' | 'Cancelled';
  
  // Notes
  notes: string;
  internalNotes: string;
  
  // Email for PDF reports (separate from customerEmail)
  email?: string; // Email field for PDF reports
  
  status: 'Active' | 'Inactive';
  createdAt: string;
  updatedAt: string;
};

export type CreateDeliveryNoteData = Omit<DeliveryNote, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateDeliveryNoteData = Partial<CreateDeliveryNoteData>;

// Error handling utility
export class DeliveryNoteError extends Error {
  constructor(message: string, public code: string) {
    super(message);
    this.name = 'DeliveryNoteError';
  }
}

// Storage key for localStorage
const STORAGE_KEY = 'delivery_notes';

// Default delivery methods
export const DELIVERY_METHODS = [
  'Standard Delivery',
  'Express Delivery',
  'Customer Pickup',
  'Same Day Delivery',
  'Scheduled Delivery'
];

// Default product units
export const PRODUCT_UNITS = [
  'bottles',
  'cases',
  'liters',
  'pieces',
  'boxes',
  'pallets'
];

// Default delivery statuses
export const DELIVERY_STATUSES = [
  'Pending',
  'In Transit',
  'Delivered',
  'Failed',
  'Cancelled'
];

// Utility functions for localStorage operations
const storage = {
  get: (): DeliveryNote[] => {
    try {
      if (typeof window === 'undefined') {
        console.log('Window is undefined, returning empty array');
        return [];
      }
      
      // Check if localStorage is available
      try {
        const test = '__localStorage_test__';
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
      } catch (e) {
        console.error('localStorage is not available:', e);
        throw new DeliveryNoteError('localStorage is not available. Check browser settings.', 'STORAGE_UNAVAILABLE');
      }
      
      console.log('Reading delivery notes from localStorage with key:', STORAGE_KEY);
      const data = localStorage.getItem(STORAGE_KEY);
      console.log('Raw delivery note data from localStorage:', data);
      
      if (!data) {
        console.log('No delivery note data found in localStorage, returning empty array');
        return [];
      }
      
      const parsed = JSON.parse(data);
      console.log('Parsed delivery note data:', parsed);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error('Error reading delivery notes from localStorage:', error);
      if (error instanceof DeliveryNoteError) throw error;
      throw new DeliveryNoteError('Failed to read data from storage', 'STORAGE_READ_ERROR');
    }
  },

  set: (data: DeliveryNote[]): void => {
    try {
      if (typeof window === 'undefined') {
        console.log('Window is undefined, cannot save delivery notes to localStorage');
        return;
      }
      
      // Check if localStorage is available
      try {
        const test = '__localStorage_test__';
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
      } catch (e) {
        console.error('localStorage is not available:', e);
        throw new DeliveryNoteError('localStorage is not available. Check browser settings.', 'STORAGE_UNAVAILABLE');
      }
      
      console.log('Saving delivery notes to localStorage:', data);
      const jsonString = JSON.stringify(data);
      localStorage.setItem(STORAGE_KEY, jsonString);
      console.log('Successfully saved delivery notes to localStorage');
      
      // Verify it was saved
      const verify = localStorage.getItem(STORAGE_KEY);
      console.log('Verification - saved delivery note data:', verify);
    } catch (error) {
      console.error('Error writing delivery notes to localStorage:', error);
      if (error instanceof DeliveryNoteError) throw error;
      throw new DeliveryNoteError('Failed to write data to storage', 'STORAGE_WRITE_ERROR');
    }
  },

  clear: (): void => {
    try {
      if (typeof window === 'undefined') return;
      
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing delivery notes localStorage:', error);
      throw new DeliveryNoteError('Failed to clear storage', 'STORAGE_CLEAR_ERROR');
    }
  }
};

// Generate unique ID
function generateId(): string {
  return Math.random().toString(16).slice(2) + '-' + Date.now().toString(16);
}

// Generate delivery note number
function generateDeliveryNoteNumber(): string {
  const date = new Date();
  const year = date.getFullYear().toString().slice(-2);
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `DN${year}${month}${day}-${random}`;
}

// Get current timestamp
function now(): string {
  return new Date().toISOString();
}

// Data Service Interface
export interface IDeliveryNoteService {
  getAll(): Promise<DeliveryNote[]>;
  getById(id: string): Promise<DeliveryNote | null>;
  create(data: CreateDeliveryNoteData): Promise<DeliveryNote>;
  update(id: string, data: UpdateDeliveryNoteData): Promise<DeliveryNote>;
  delete(id: string): Promise<void>;
  search(query: string): Promise<DeliveryNote[]>;
  filterByStatus(status: 'all' | 'Active' | 'Inactive'): Promise<DeliveryNote[]>;
  filterByDeliveryStatus(status: 'all' | 'Pending' | 'In Transit' | 'Delivered' | 'Failed' | 'Cancelled'): Promise<DeliveryNote[]>;
}

// LocalStorage Implementation
class LocalStorageDeliveryNoteService implements IDeliveryNoteService {
  
  async getAll(): Promise<DeliveryNote[]> {
    try {
      const data = storage.get();
      return data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } catch (error) {
      throw error;
    }
  }

  async getById(id: string): Promise<DeliveryNote | null> {
    try {
      const data = storage.get();
      return data.find(item => item.id === id) || null;
    } catch (error) {
      throw error;
    }
  }

  async create(data: CreateDeliveryNoteData): Promise<DeliveryNote> {
    try {
      console.log('Creating new delivery note with data:', data);
      const currentData = storage.get();
      console.log('Current delivery note data from storage:', currentData);
      
      const newNote: DeliveryNote = {
        ...data,
        id: generateId(),
        deliveryNoteNumber: data.deliveryNoteNumber || generateDeliveryNoteNumber(),
        createdAt: now(),
        updatedAt: now(),
      };

      console.log('New delivery note created:', newNote);
      const updatedData = [newNote, ...currentData];
      console.log('Updated delivery note data array:', updatedData);
      
      storage.set(updatedData);
      console.log('Create delivery note operation completed successfully');

      return newNote;
    } catch (error) {
      console.error('Error in create delivery note function:', error);
      throw error;
    }
  }

  async update(id: string, data: UpdateDeliveryNoteData): Promise<DeliveryNote> {
    try {
      const currentData = storage.get();
      const index = currentData.findIndex(item => item.id === id);
      
      if (index === -1) {
        throw new DeliveryNoteError('Delivery note not found', 'NOT_FOUND');
      }

      const updatedNote: DeliveryNote = {
        ...currentData[index],
        ...data,
        id, // Ensure ID doesn't change
        updatedAt: now(),
      };

      currentData[index] = updatedNote;
      storage.set(currentData);

      return updatedNote;
    } catch (error) {
      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    try {
      const currentData = storage.get();
      const filteredData = currentData.filter(item => item.id !== id);
      
      if (filteredData.length === currentData.length) {
        throw new DeliveryNoteError('Delivery note not found', 'NOT_FOUND');
      }

      storage.set(filteredData);
    } catch (error) {
      throw error;
    }
  }

  async search(query: string): Promise<DeliveryNote[]> {
    try {
      const data = storage.get();
      const normalizedQuery = query.trim().toLowerCase();
      
      if (!normalizedQuery) return data;

      return data.filter(item => {
        const searchableText = [
          item.deliveryNoteNumber,
          item.customerName,
          item.customerCode,
          item.driverName,
          item.vehicleNumber,
          item.deliveryAddress,
          item.deliveryCity,
          ...item.items.map(i => i.productName),
          ...item.items.map(i => i.productCode),
        ].filter(Boolean).join(' ').toLowerCase();

        return searchableText.includes(normalizedQuery);
      });
    } catch (error) {
      throw error;
    }
  }

  async filterByStatus(status: 'all' | 'Active' | 'Inactive'): Promise<DeliveryNote[]> {
    try {
      const data = storage.get();
      
      if (status === 'all') return data;
      
      return data.filter(item => item.status === status);
    } catch (error) {
      throw error;
    }
  }

  async filterByDeliveryStatus(status: 'all' | 'Pending' | 'In Transit' | 'Delivered' | 'Failed' | 'Cancelled'): Promise<DeliveryNote[]> {
    try {
      const data = storage.get();
      
      if (status === 'all') return data;
      
      return data.filter(item => item.deliveryStatus === status);
    } catch (error) {
      throw error;
    }
  }
}

// Export singleton instance
export const deliveryNoteService = new LocalStorageDeliveryNoteService();

// Utility functions for common operations
export const deliveryNoteUtils = {
  // Export data to JSON
  exportData: async (): Promise<string> => {
    try {
      const data = await deliveryNoteService.getAll();
      return JSON.stringify(data, null, 2);
    } catch (error) {
      throw error;
    }
  },

  // Import data from JSON
  importData: async (jsonData: string): Promise<void> => {
    try {
      const data = JSON.parse(jsonData);
      if (!Array.isArray(data)) {
        throw new DeliveryNoteError('Invalid data format', 'INVALID_FORMAT');
      }

      for (const item of data) {
        if (item.id && item.deliveryNoteNumber && Array.isArray(item.items)) {
          // Remove id and timestamps as they'll be auto-generated
          const { id, createdAt, updatedAt, ...createData } = item;
          await deliveryNoteService.create(createData);
        }
      }
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new DeliveryNoteError('Invalid JSON format', 'INVALID_JSON');
      }
      throw error;
    }
  },

  // Clear all data
  clearAllData: async (): Promise<void> => {
    try {
      const allData = await deliveryNoteService.getAll();
      for (const item of allData) {
        await deliveryNoteService.delete(item.id);
      }
    } catch (error) {
      throw error;
    }
  },

  // Calculate totals for items
  calculateTotals: (items: DeliveryNoteItem[]): { subtotal: number; taxAmount: number; totalAmount: number } => {
    const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
    const taxAmount = subtotal * 0.15; // 15% VAT (adjust as needed)
    const totalAmount = subtotal + taxAmount;
    
    return {
      subtotal: Math.round(subtotal * 100) / 100,
      taxAmount: Math.round(taxAmount * 100) / 100,
      totalAmount: Math.round(totalAmount * 100) / 100,
    };
  },

  // Generate delivery note number
  generateDeliveryNoteNumber,

  // Create empty item
  createEmptyItem: (): DeliveryNoteItem => ({
    productCode: '',
    productName: '',
    description: '',
    quantity: 0,
    unit: 'bottles',
    batchNumber: '',
    expiryDate: '',
    unitPrice: 0,
    totalPrice: 0,
  }),

  // Calculate item total price
  calculateItemTotal: (quantity: number, unitPrice: number): number => {
    return Math.round(quantity * unitPrice * 100) / 100;
  },

  // Format currency
  formatCurrency: (amount: number): string => {
    return new Intl.NumberFormat('en-ZA', {
      style: 'currency',
      currency: 'ZAR',
    }).format(amount);
  },
};