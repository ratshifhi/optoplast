// Klipdrift Product Line Register Data Service
// Similar structure to other form services

export type KlipdriftRegisterEntry = {
  dateTime: string;
  batch: string;
  bagNumber: string;
  batchId: string;
  bagWeightBeforeGassing: string;
  bagWeightAfterGassing: string;
};

export type KlipdriftRegisterSheet = {
  id: string;
  formNumber: string; // F-03-01-06
  revision: string; // Rev.0
  date: string; // Date: 24/11/2025
  byKValentyn: string; // By: K. Valentyn
  email?: string; // Email field for PDF reports
  entries: KlipdriftRegisterEntry[];
  status: 'Active' | 'Inactive';
  createdAt: string;
  updatedAt: string;
};

export type CreateKlipdriftRegisterData = Omit<KlipdriftRegisterSheet, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateKlipdriftRegisterData = Partial<CreateKlipdriftRegisterData>;

// Error handling utility
export class KlipdriftRegisterError extends Error {
  constructor(message: string, public code: string) {
    super(message);
    this.name = 'KlipdriftRegisterError';
  }
}

// Storage key for localStorage
const STORAGE_KEY = 'klipdrift_register_sheets';

// Utility functions for localStorage operations
const storage = {
  get: (): KlipdriftRegisterSheet[] => {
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
        throw new KlipdriftRegisterError('localStorage is not available. Check browser settings.', 'STORAGE_UNAVAILABLE');
      }
      
      console.log('Reading klipdrift register sheets from localStorage with key:', STORAGE_KEY);
      const data = localStorage.getItem(STORAGE_KEY);
      console.log('Raw klipdrift register data from localStorage:', data);
      
      if (!data) {
        console.log('No klipdrift register data found in localStorage, returning empty array');
        return [];
      }
      
      const parsed = JSON.parse(data);
      console.log('Parsed klipdrift register data:', parsed);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error('Error reading klipdrift register sheets from localStorage:', error);
      if (error instanceof KlipdriftRegisterError) throw error;
      throw new KlipdriftRegisterError('Failed to read data from storage', 'STORAGE_READ_ERROR');
    }
  },

  set: (data: KlipdriftRegisterSheet[]): void => {
    try {
      if (typeof window === 'undefined') {
        console.log('Window is undefined, cannot save klipdrift register sheets to localStorage');
        return;
      }
      
      // Check if localStorage is available
      try {
        const test = '__localStorage_test__';
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
      } catch (e) {
        console.error('localStorage is not available:', e);
        throw new KlipdriftRegisterError('localStorage is not available. Check browser settings.', 'STORAGE_UNAVAILABLE');
      }
      
      console.log('Saving klipdrift register sheets to localStorage:', data);
      const jsonString = JSON.stringify(data);
      localStorage.setItem(STORAGE_KEY, jsonString);
      console.log('Successfully saved klipdrift register sheets to localStorage');
      
      // Verify it was saved
      const verify = localStorage.getItem(STORAGE_KEY);
      console.log('Verification - saved klipdrift register data:', verify);
    } catch (error) {
      console.error('Error writing klipdrift register sheets to localStorage:', error);
      if (error instanceof KlipdriftRegisterError) throw error;
      throw new KlipdriftRegisterError('Failed to write data to storage', 'STORAGE_WRITE_ERROR');
    }
  },

  clear: (): void => {
    try {
      if (typeof window === 'undefined') return;
      
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing klipdrift register sheets localStorage:', error);
      throw new KlipdriftRegisterError('Failed to clear storage', 'STORAGE_CLEAR_ERROR');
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
export interface IKlipdriftRegisterService {
  getAll(): Promise<KlipdriftRegisterSheet[]>;
  getById(id: string): Promise<KlipdriftRegisterSheet | null>;
  create(data: CreateKlipdriftRegisterData): Promise<KlipdriftRegisterSheet>;
  update(id: string, data: UpdateKlipdriftRegisterData): Promise<KlipdriftRegisterSheet>;
  delete(id: string): Promise<void>;
  search(query: string): Promise<KlipdriftRegisterSheet[]>;
  filterByStatus(status: 'all' | 'Active' | 'Inactive'): Promise<KlipdriftRegisterSheet[]>;
}

// LocalStorage Implementation
class LocalStorageKlipdriftRegisterService implements IKlipdriftRegisterService {
  
  async getAll(): Promise<KlipdriftRegisterSheet[]> {
    try {
      const data = storage.get();
      return data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } catch (error) {
      throw error;
    }
  }

  async getById(id: string): Promise<KlipdriftRegisterSheet | null> {
    try {
      const data = storage.get();
      return data.find(item => item.id === id) || null;
    } catch (error) {
      throw error;
    }
  }

  async create(data: CreateKlipdriftRegisterData): Promise<KlipdriftRegisterSheet> {
    try {
      console.log('Creating new klipdrift register sheet with data:', data);
      const currentData = storage.get();
      console.log('Current klipdrift register data from storage:', currentData);
      
      const newSheet: KlipdriftRegisterSheet = {
        ...data,
        id: generateId(),
        createdAt: now(),
        updatedAt: now(),
      };

      console.log('New klipdrift register sheet created:', newSheet);
      const updatedData = [newSheet, ...currentData];
      console.log('Updated klipdrift register data array:', updatedData);
      
      storage.set(updatedData);
      console.log('Create klipdrift register sheet operation completed successfully');

      return newSheet;
    } catch (error) {
      console.error('Error in create klipdrift register sheet function:', error);
      throw error;
    }
  }

  async update(id: string, data: UpdateKlipdriftRegisterData): Promise<KlipdriftRegisterSheet> {
    try {
      const currentData = storage.get();
      const index = currentData.findIndex(item => item.id === id);
      
      if (index === -1) {
        throw new KlipdriftRegisterError('Klipdrift register sheet not found', 'NOT_FOUND');
      }

      const updatedSheet: KlipdriftRegisterSheet = {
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
        throw new KlipdriftRegisterError('Klipdrift register sheet not found', 'NOT_FOUND');
      }

      storage.set(filteredData);
    } catch (error) {
      throw error;
    }
  }

  async search(query: string): Promise<KlipdriftRegisterSheet[]> {
    try {
      const data = storage.get();
      const normalizedQuery = query.trim().toLowerCase();
      
      if (!normalizedQuery) return data;

      return data.filter(item => {
        const searchableText = [
          item.formNumber,
          item.date,
          item.byKValentyn,
          ...item.entries.map(entry => entry.batch),
          ...item.entries.map(entry => entry.bagNumber),
          ...item.entries.map(entry => entry.batchId),
        ].filter(Boolean).join(' ').toLowerCase();

        return searchableText.includes(normalizedQuery);
      });
    } catch (error) {
      throw error;
    }
  }

  async filterByStatus(status: 'all' | 'Active' | 'Inactive'): Promise<KlipdriftRegisterSheet[]> {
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
export const klipdriftRegisterService = new LocalStorageKlipdriftRegisterService();

// Utility functions for common operations
export const klipdriftRegisterUtils = {
  // Export data to JSON
  exportData: async (): Promise<string> => {
    try {
      const data = await klipdriftRegisterService.getAll();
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
        throw new KlipdriftRegisterError('Invalid data format', 'INVALID_FORMAT');
      }

      for (const item of data) {
        if (item.id && item.date && item.formNumber && Array.isArray(item.entries)) {
          // Remove id and timestamps as they'll be auto-generated
          const { id, createdAt, updatedAt, ...createData } = item;
          await klipdriftRegisterService.create(createData);
        }
      }
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new KlipdriftRegisterError('Invalid JSON format', 'INVALID_JSON');
      }
      throw error;
    }
  },

  // Clear all data
  clearAllData: async (): Promise<void> => {
    try {
      const allData = await klipdriftRegisterService.getAll();
      for (const item of allData) {
        await klipdriftRegisterService.delete(item.id);
      }
    } catch (error) {
      throw error;
    }
  },

  // Calculate weight difference
  calculateWeightDifference: (beforeWeight: string, afterWeight: string): number => {
    const before = parseFloat(beforeWeight?.trim() || '0') || 0;
    const after = parseFloat(afterWeight?.trim() || '0') || 0;
    return after - before;
  },
};