// Supplier Inspection Data Service
// Similar structure to form-submission service

export type SupplierInspectionEntry = {
  date: string;
  delNoteInvNumber: string;
  company: string;
  vehicleRegistration: string;
  vehicleClean: string; // Yes/No
  correctGoods: string; // Yes/No
  goodsDry: string; // Yes/No
  goodsNotDamaged: string; // Yes/No
  goodsClean: string; // Yes/No
  batchNo: string;
  checker: string;
};

export type SupplierInspection = {
  id: string;
  formNumber: string; // F-03-01-35
  revision: string; // REV. 3
  date: string;
  inspectedBy: string; // By: K. Valentyn
  email?: string; // Email field for PDF reports
  entries: SupplierInspectionEntry[];
  status: 'Active' | 'Inactive';
  createdAt: string;
  updatedAt: string;
};

export type CreateSupplierInspectionData = Omit<SupplierInspection, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateSupplierInspectionData = Partial<CreateSupplierInspectionData>;

// Error handling utility
export class SupplierInspectionError extends Error {
  constructor(message: string, public code: string) {
    super(message);
    this.name = 'SupplierInspectionError';
  }
}

// Storage key for localStorage
const STORAGE_KEY = 'supplier_inspections';

// Utility functions for localStorage operations
const storage = {
  get: (): SupplierInspection[] => {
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
        throw new SupplierInspectionError('localStorage is not available. Check browser settings.', 'STORAGE_UNAVAILABLE');
      }
      
      console.log('Reading supplier inspections from localStorage with key:', STORAGE_KEY);
      const data = localStorage.getItem(STORAGE_KEY);
      console.log('Raw supplier inspection data from localStorage:', data);
      
      if (!data) {
        console.log('No supplier inspection data found in localStorage, returning empty array');
        return [];
      }
      
      const parsed = JSON.parse(data);
      console.log('Parsed supplier inspection data:', parsed);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error('Error reading supplier inspections from localStorage:', error);
      if (error instanceof SupplierInspectionError) throw error;
      throw new SupplierInspectionError('Failed to read data from storage', 'STORAGE_READ_ERROR');
    }
  },

  set: (data: SupplierInspection[]): void => {
    try {
      if (typeof window === 'undefined') {
        console.log('Window is undefined, cannot save supplier inspections to localStorage');
        return;
      }
      
      // Check if localStorage is available
      try {
        const test = '__localStorage_test__';
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
      } catch (e) {
        console.error('localStorage is not available:', e);
        throw new SupplierInspectionError('localStorage is not available. Check browser settings.', 'STORAGE_UNAVAILABLE');
      }
      
      console.log('Saving supplier inspections to localStorage:', data);
      const jsonString = JSON.stringify(data);
      localStorage.setItem(STORAGE_KEY, jsonString);
      console.log('Successfully saved supplier inspections to localStorage');
      
      // Verify it was saved
      const verify = localStorage.getItem(STORAGE_KEY);
      console.log('Verification - saved supplier inspection data:', verify);
    } catch (error) {
      console.error('Error writing supplier inspections to localStorage:', error);
      if (error instanceof SupplierInspectionError) throw error;
      throw new SupplierInspectionError('Failed to write data to storage', 'STORAGE_WRITE_ERROR');
    }
  },

  clear: (): void => {
    try {
      if (typeof window === 'undefined') return;
      
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing supplier inspections localStorage:', error);
      throw new SupplierInspectionError('Failed to clear storage', 'STORAGE_CLEAR_ERROR');
    }
  }
};

// Generate unique ID
function generateId(): string {
  return Math.random().toString(16).slice(2) + '-' + Date.now().toString(16);
}

// Get current timestamp
function now(): string {
  return new Date().toISOString();
}

// Data Service Interface
export interface ISupplierInspectionService {
  getAll(): Promise<SupplierInspection[]>;
  getById(id: string): Promise<SupplierInspection | null>;
  create(data: CreateSupplierInspectionData): Promise<SupplierInspection>;
  update(id: string, data: UpdateSupplierInspectionData): Promise<SupplierInspection>;
  delete(id: string): Promise<void>;
  search(query: string): Promise<SupplierInspection[]>;
  filterByStatus(status: 'all' | 'Active' | 'Inactive'): Promise<SupplierInspection[]>;
}

// LocalStorage Implementation
class LocalStorageSupplierInspectionService implements ISupplierInspectionService {
  
  async getAll(): Promise<SupplierInspection[]> {
    try {
      const data = storage.get();
      return data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } catch (error) {
      throw error;
    }
  }

  async getById(id: string): Promise<SupplierInspection | null> {
    try {
      const data = storage.get();
      return data.find(item => item.id === id) || null;
    } catch (error) {
      throw error;
    }
  }

  async create(data: CreateSupplierInspectionData): Promise<SupplierInspection> {
    try {
      console.log('Creating new supplier inspection with data:', data);
      const currentData = storage.get();
      console.log('Current supplier inspection data from storage:', currentData);
      
      const newInspection: SupplierInspection = {
        ...data,
        id: generateId(),
        createdAt: now(),
        updatedAt: now(),
      };

      console.log('New supplier inspection created:', newInspection);
      const updatedData = [newInspection, ...currentData];
      console.log('Updated supplier inspection data array:', updatedData);
      
      storage.set(updatedData);
      console.log('Create supplier inspection operation completed successfully');

      return newInspection;
    } catch (error) {
      console.error('Error in create supplier inspection function:', error);
      throw error;
    }
  }

  async update(id: string, data: UpdateSupplierInspectionData): Promise<SupplierInspection> {
    try {
      const currentData = storage.get();
      const index = currentData.findIndex(item => item.id === id);
      
      if (index === -1) {
        throw new SupplierInspectionError('Supplier inspection not found', 'NOT_FOUND');
      }

      const updatedInspection: SupplierInspection = {
        ...currentData[index],
        ...data,
        id, // Ensure ID doesn't change
        updatedAt: now(),
      };

      currentData[index] = updatedInspection;
      storage.set(currentData);

      return updatedInspection;
    } catch (error) {
      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    try {
      const currentData = storage.get();
      const filteredData = currentData.filter(item => item.id !== id);
      
      if (filteredData.length === currentData.length) {
        throw new SupplierInspectionError('Supplier inspection not found', 'NOT_FOUND');
      }

      storage.set(filteredData);
    } catch (error) {
      throw error;
    }
  }

  async search(query: string): Promise<SupplierInspection[]> {
    try {
      const data = storage.get();
      const normalizedQuery = query.trim().toLowerCase();
      
      if (!normalizedQuery) return data;

      return data.filter(item => {
        const searchableText = [
          item.formNumber,
          item.date,
          item.inspectedBy,
          ...item.entries.map(entry => entry.company),
          ...item.entries.map(entry => entry.delNoteInvNumber),
        ].filter(Boolean).join(' ').toLowerCase();

        return searchableText.includes(normalizedQuery);
      });
    } catch (error) {
      throw error;
    }
  }

  async filterByStatus(status: 'all' | 'Active' | 'Inactive'): Promise<SupplierInspection[]> {
    try {
      const data = storage.get();
      
      if (status === 'all') return data;
      
      return data.filter(item => item.status === status);
    } catch (error) {
      throw error;
    }
  }
}

// Export singleton instance
export const supplierInspectionService = new LocalStorageSupplierInspectionService();

// Utility functions for common operations
export const supplierInspectionUtils = {
  // Export data to JSON
  exportData: async (): Promise<string> => {
    try {
      const data = await supplierInspectionService.getAll();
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
        throw new SupplierInspectionError('Invalid data format', 'INVALID_FORMAT');
      }

      for (const item of data) {
        if (item.id && item.date && item.formNumber && Array.isArray(item.entries)) {
          // Remove id and timestamps as they'll be auto-generated
          const { id, createdAt, updatedAt, ...createData } = item;
          await supplierInspectionService.create(createData);
        }
      }
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new SupplierInspectionError('Invalid JSON format', 'INVALID_JSON');
      }
      throw error;
    }
  },

  // Clear all data
  clearAllData: async (): Promise<void> => {
    try {
      const allData = await supplierInspectionService.getAll();
      for (const item of allData) {
        await supplierInspectionService.delete(item.id);
      }
    } catch (error) {
      throw error;
    }
  },
};