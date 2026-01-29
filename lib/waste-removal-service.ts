// FSMS Container Waste Removal Register Data Service
// Similar structure to form-submission and supplier-inspection services

export type WasteRemovalEntry = {
  date: string;
  capReprints: string;
  capRejects: string;
  corkRejects: string;
  dailyWaste: string;
  checkedBy: string;
};

export type WasteRemovalRegister = {
  id: string;
  formNumber: string; // F-02-03-13
  revision: string; // REV. 01
  date: string;
  registeredBy: string; // By: K. Valentyn
  email?: string; // Email field for PDF reports
  entries: WasteRemovalEntry[];
  status: 'Active' | 'Inactive';
  createdAt: string;
  updatedAt: string;
};

export type CreateWasteRemovalData = Omit<WasteRemovalRegister, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateWasteRemovalData = Partial<CreateWasteRemovalData>;

// Error handling utility
export class WasteRemovalError extends Error {
  constructor(message: string, public code: string) {
    super(message);
    this.name = 'WasteRemovalError';
  }
}

// Storage key for localStorage
const STORAGE_KEY = 'waste_removal_registers';

// Utility functions for localStorage operations
const storage = {
  get: (): WasteRemovalRegister[] => {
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
        throw new WasteRemovalError('localStorage is not available. Check browser settings.', 'STORAGE_UNAVAILABLE');
      }
      
      console.log('Reading waste removal registers from localStorage with key:', STORAGE_KEY);
      const data = localStorage.getItem(STORAGE_KEY);
      console.log('Raw waste removal data from localStorage:', data);
      
      if (!data) {
        console.log('No waste removal data found in localStorage, returning empty array');
        return [];
      }
      
      const parsed = JSON.parse(data);
      console.log('Parsed waste removal data:', parsed);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error('Error reading waste removal registers from localStorage:', error);
      if (error instanceof WasteRemovalError) throw error;
      throw new WasteRemovalError('Failed to read data from storage', 'STORAGE_READ_ERROR');
    }
  },

  set: (data: WasteRemovalRegister[]): void => {
    try {
      if (typeof window === 'undefined') {
        console.log('Window is undefined, cannot save waste removal registers to localStorage');
        return;
      }
      
      // Check if localStorage is available
      try {
        const test = '__localStorage_test__';
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
      } catch (e) {
        console.error('localStorage is not available:', e);
        throw new WasteRemovalError('localStorage is not available. Check browser settings.', 'STORAGE_UNAVAILABLE');
      }
      
      console.log('Saving waste removal registers to localStorage:', data);
      const jsonString = JSON.stringify(data);
      localStorage.setItem(STORAGE_KEY, jsonString);
      console.log('Successfully saved waste removal registers to localStorage');
      
      // Verify it was saved
      const verify = localStorage.getItem(STORAGE_KEY);
      console.log('Verification - saved waste removal data:', verify);
    } catch (error) {
      console.error('Error writing waste removal registers to localStorage:', error);
      if (error instanceof WasteRemovalError) throw error;
      throw new WasteRemovalError('Failed to write data to storage', 'STORAGE_WRITE_ERROR');
    }
  },

  clear: (): void => {
    try {
      if (typeof window === 'undefined') return;
      
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing waste removal registers localStorage:', error);
      throw new WasteRemovalError('Failed to clear storage', 'STORAGE_CLEAR_ERROR');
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
export interface IWasteRemovalService {
  getAll(): Promise<WasteRemovalRegister[]>;
  getById(id: string): Promise<WasteRemovalRegister | null>;
  create(data: CreateWasteRemovalData): Promise<WasteRemovalRegister>;
  update(id: string, data: UpdateWasteRemovalData): Promise<WasteRemovalRegister>;
  delete(id: string): Promise<void>;
  search(query: string): Promise<WasteRemovalRegister[]>;
  filterByStatus(status: 'all' | 'Active' | 'Inactive'): Promise<WasteRemovalRegister[]>;
}

// LocalStorage Implementation
class LocalStorageWasteRemovalService implements IWasteRemovalService {
  
  async getAll(): Promise<WasteRemovalRegister[]> {
    try {
      const data = storage.get();
      return data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } catch (error) {
      throw error;
    }
  }

  async getById(id: string): Promise<WasteRemovalRegister | null> {
    try {
      const data = storage.get();
      return data.find(item => item.id === id) || null;
    } catch (error) {
      throw error;
    }
  }

  async create(data: CreateWasteRemovalData): Promise<WasteRemovalRegister> {
    try {
      console.log('Creating new waste removal register with data:', data);
      const currentData = storage.get();
      console.log('Current waste removal data from storage:', currentData);
      
      const newRegister: WasteRemovalRegister = {
        ...data,
        id: generateId(),
        createdAt: now(),
        updatedAt: now(),
      };

      console.log('New waste removal register created:', newRegister);
      const updatedData = [newRegister, ...currentData];
      console.log('Updated waste removal data array:', updatedData);
      
      storage.set(updatedData);
      console.log('Create waste removal register operation completed successfully');

      return newRegister;
    } catch (error) {
      console.error('Error in create waste removal register function:', error);
      throw error;
    }
  }

  async update(id: string, data: UpdateWasteRemovalData): Promise<WasteRemovalRegister> {
    try {
      const currentData = storage.get();
      const index = currentData.findIndex(item => item.id === id);
      
      if (index === -1) {
        throw new WasteRemovalError('Waste removal register not found', 'NOT_FOUND');
      }

      const updatedRegister: WasteRemovalRegister = {
        ...currentData[index],
        ...data,
        id, // Ensure ID doesn't change
        updatedAt: now(),
      };

      currentData[index] = updatedRegister;
      storage.set(currentData);

      return updatedRegister;
    } catch (error) {
      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    try {
      const currentData = storage.get();
      const filteredData = currentData.filter(item => item.id !== id);
      
      if (filteredData.length === currentData.length) {
        throw new WasteRemovalError('Waste removal register not found', 'NOT_FOUND');
      }

      storage.set(filteredData);
    } catch (error) {
      throw error;
    }
  }

  async search(query: string): Promise<WasteRemovalRegister[]> {
    try {
      const data = storage.get();
      const normalizedQuery = query.trim().toLowerCase();
      
      if (!normalizedQuery) return data;

      return data.filter(item => {
        const searchableText = [
          item.formNumber,
          item.date,
          item.registeredBy,
          ...item.entries.map(entry => entry.checkedBy),
        ].filter(Boolean).join(' ').toLowerCase();

        return searchableText.includes(normalizedQuery);
      });
    } catch (error) {
      throw error;
    }
  }

  async filterByStatus(status: 'all' | 'Active' | 'Inactive'): Promise<WasteRemovalRegister[]> {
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
export const wasteRemovalService = new LocalStorageWasteRemovalService();

// Utility functions for common operations
export const wasteRemovalUtils = {
  // Export data to JSON
  exportData: async (): Promise<string> => {
    try {
      const data = await wasteRemovalService.getAll();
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
        throw new WasteRemovalError('Invalid data format', 'INVALID_FORMAT');
      }

      for (const item of data) {
        if (item.id && item.date && item.formNumber && Array.isArray(item.entries)) {
          // Remove id and timestamps as they'll be auto-generated
          const { id, createdAt, updatedAt, ...createData } = item;
          await wasteRemovalService.create(createData);
        }
      }
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new WasteRemovalError('Invalid JSON format', 'INVALID_JSON');
      }
      throw error;
    }
  },

  // Clear all data
  clearAllData: async (): Promise<void> => {
    try {
      const allData = await wasteRemovalService.getAll();
      for (const item of allData) {
        await wasteRemovalService.delete(item.id);
      }
    } catch (error) {
      throw error;
    }
  },
};