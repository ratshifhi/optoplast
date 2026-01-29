// Overall Register Data Service
// Similar structure to other form services

export type OverallRegisterEntry = {
  name: string;
  dateOut: string;
  dateIn: string;
  signatureOut: string;
  signatureIn: string;
};

export type OverallRegisterSheet = {
  id: string;
  formNumber: string; // F-05-01-09
  revision: string; // REV. 02
  date: string; // DATE 06/10/25
  byNPatience: string; // By: N.Patience
  email?: string; // Email field for PDF reports
  entries: OverallRegisterEntry[];
  status: 'Active' | 'Inactive';
  createdAt: string;
  updatedAt: string;
};

export type CreateOverallRegisterData = Omit<OverallRegisterSheet, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateOverallRegisterData = Partial<CreateOverallRegisterData>;

// Error handling utility
export class OverallRegisterError extends Error {
  constructor(message: string, public code: string) {
    super(message);
    this.name = 'OverallRegisterError';
  }
}

// Storage key for localStorage
const STORAGE_KEY = 'overall_register_sheets';

// Utility functions for localStorage operations
const storage = {
  get: (): OverallRegisterSheet[] => {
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
        throw new OverallRegisterError('localStorage is not available. Check browser settings.', 'STORAGE_UNAVAILABLE');
      }
      
      console.log('Reading overall register sheets from localStorage with key:', STORAGE_KEY);
      const data = localStorage.getItem(STORAGE_KEY);
      console.log('Raw overall register data from localStorage:', data);
      
      if (!data) {
        console.log('No overall register data found in localStorage, returning empty array');
        return [];
      }
      
      const parsed = JSON.parse(data);
      console.log('Parsed overall register data:', parsed);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error('Error reading overall register sheets from localStorage:', error);
      if (error instanceof OverallRegisterError) throw error;
      throw new OverallRegisterError('Failed to read data from storage', 'STORAGE_READ_ERROR');
    }
  },

  set: (data: OverallRegisterSheet[]): void => {
    try {
      if (typeof window === 'undefined') {
        console.log('Window is undefined, cannot save overall register sheets to localStorage');
        return;
      }
      
      // Check if localStorage is available
      try {
        const test = '__localStorage_test__';
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
      } catch (e) {
        console.error('localStorage is not available:', e);
        throw new OverallRegisterError('localStorage is not available. Check browser settings.', 'STORAGE_UNAVAILABLE');
      }
      
      console.log('Saving overall register sheets to localStorage:', data);
      const jsonString = JSON.stringify(data);
      localStorage.setItem(STORAGE_KEY, jsonString);
      console.log('Successfully saved overall register sheets to localStorage');
      
      // Verify it was saved
      const verify = localStorage.getItem(STORAGE_KEY);
      console.log('Verification - saved overall register data:', verify);
    } catch (error) {
      console.error('Error writing overall register sheets to localStorage:', error);
      if (error instanceof OverallRegisterError) throw error;
      throw new OverallRegisterError('Failed to write data to storage', 'STORAGE_WRITE_ERROR');
    }
  },

  clear: (): void => {
    try {
      if (typeof window === 'undefined') return;
      
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing overall register sheets localStorage:', error);
      throw new OverallRegisterError('Failed to clear storage', 'STORAGE_CLEAR_ERROR');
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
export interface IOverallRegisterService {
  getAll(): Promise<OverallRegisterSheet[]>;
  getById(id: string): Promise<OverallRegisterSheet | null>;
  create(data: CreateOverallRegisterData): Promise<OverallRegisterSheet>;
  update(id: string, data: UpdateOverallRegisterData): Promise<OverallRegisterSheet>;
  delete(id: string): Promise<void>;
  search(query: string): Promise<OverallRegisterSheet[]>;
  filterByStatus(status: 'all' | 'Active' | 'Inactive'): Promise<OverallRegisterSheet[]>;
}

// LocalStorage Implementation
class LocalStorageOverallRegisterService implements IOverallRegisterService {
  
  async getAll(): Promise<OverallRegisterSheet[]> {
    try {
      const data = storage.get();
      return data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } catch (error) {
      throw error;
    }
  }

  async getById(id: string): Promise<OverallRegisterSheet | null> {
    try {
      const data = storage.get();
      return data.find(item => item.id === id) || null;
    } catch (error) {
      throw error;
    }
  }

  async create(data: CreateOverallRegisterData): Promise<OverallRegisterSheet> {
    try {
      console.log('Creating new overall register sheet with data:', data);
      const currentData = storage.get();
      console.log('Current overall register data from storage:', currentData);
      
      const newSheet: OverallRegisterSheet = {
        ...data,
        id: generateId(),
        createdAt: now(),
        updatedAt: now(),
      };

      console.log('New overall register sheet created:', newSheet);
      const updatedData = [newSheet, ...currentData];
      console.log('Updated overall register data array:', updatedData);
      
      storage.set(updatedData);
      console.log('Create overall register sheet operation completed successfully');

      return newSheet;
    } catch (error) {
      console.error('Error in create overall register sheet function:', error);
      throw error;
    }
  }

  async update(id: string, data: UpdateOverallRegisterData): Promise<OverallRegisterSheet> {
    try {
      const currentData = storage.get();
      const index = currentData.findIndex(item => item.id === id);
      
      if (index === -1) {
        throw new OverallRegisterError('Overall register sheet not found', 'NOT_FOUND');
      }

      const updatedSheet: OverallRegisterSheet = {
        ...currentData[index],
        ...data,
        id, // Ensure ID doesn't change
        updatedAt: now(),
      };

      currentData[index] = updatedSheet;
      storage.set(currentData);

      return updatedSheet;
    } catch (error) {
      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    try {
      const currentData = storage.get();
      const filteredData = currentData.filter(item => item.id !== id);
      
      if (filteredData.length === currentData.length) {
        throw new OverallRegisterError('Overall register sheet not found', 'NOT_FOUND');
      }

      storage.set(filteredData);
    } catch (error) {
      throw error;
    }
  }

  async search(query: string): Promise<OverallRegisterSheet[]> {
    try {
      const data = storage.get();
      const normalizedQuery = query.trim().toLowerCase();
      
      if (!normalizedQuery) return data;

      return data.filter(item => {
        const searchableText = [
          item.formNumber,
          item.date,
          item.byNPatience,
          ...item.entries.map(entry => entry.name),
        ].filter(Boolean).join(' ').toLowerCase();

        return searchableText.includes(normalizedQuery);
      });
    } catch (error) {
      throw error;
    }
  }

  async filterByStatus(status: 'all' | 'Active' | 'Inactive'): Promise<OverallRegisterSheet[]> {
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
export const overallRegisterService = new LocalStorageOverallRegisterService();

// Utility functions for common operations
export const overallRegisterUtils = {
  // Export data to JSON
  exportData: async (): Promise<string> => {
    try {
      const data = await overallRegisterService.getAll();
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
        throw new OverallRegisterError('Invalid data format', 'INVALID_FORMAT');
      }

      for (const item of data) {
        if (item.id && item.date && item.formNumber && Array.isArray(item.entries)) {
          // Remove id and timestamps as they'll be auto-generated
          const { id, createdAt, updatedAt, ...createData } = item;
          await overallRegisterService.create(createData);
        }
      }
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new OverallRegisterError('Invalid JSON format', 'INVALID_JSON');
      }
      throw error;
    }
  },

  // Clear all data
  clearAllData: async (): Promise<void> => {
    try {
      const allData = await overallRegisterService.getAll();
      for (const item of allData) {
        await overallRegisterService.delete(item.id);
      }
    } catch (error) {
      throw error;
    }
  },
};