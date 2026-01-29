// Cork Received Sheet Data Service
// Similar structure to other form services

export type CorkReceivedEntry = {
  date: string;
  corkGrade: string;
  supplier: string;
  batchAllocated: string;
  bagWeight: string;
  qtyGlued: string;
  rejects: string;
  goodOvers: string;
  gluers: string;
};

export type CorkReceivedSheet = {
  id: string;
  formNumber: string; // F-03-01-17
  revision: string; // REV. 02
  date: string;
  receivedBy: string; // By: G. Toerien
  email?: string; // Email field for PDF reports
  entries: CorkReceivedEntry[];
  status: 'Active' | 'Inactive';
  createdAt: string;
  updatedAt: string;
};

export type CreateCorkReceivedData = Omit<CorkReceivedSheet, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateCorkReceivedData = Partial<CreateCorkReceivedData>;

// Error handling utility
export class CorkReceivedError extends Error {
  constructor(message: string, public code: string) {
    super(message);
    this.name = 'CorkReceivedError';
  }
}

// Storage key for localStorage
const STORAGE_KEY = 'cork_received_sheets';

// Utility functions for localStorage operations
const storage = {
  get: (): CorkReceivedSheet[] => {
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
        throw new CorkReceivedError('localStorage is not available. Check browser settings.', 'STORAGE_UNAVAILABLE');
      }
      
      console.log('Reading cork received sheets from localStorage with key:', STORAGE_KEY);
      const data = localStorage.getItem(STORAGE_KEY);
      console.log('Raw cork received data from localStorage:', data);
      
      if (!data) {
        console.log('No cork received data found in localStorage, returning empty array');
        return [];
      }
      
      const parsed = JSON.parse(data);
      console.log('Parsed cork received data:', parsed);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error('Error reading cork received sheets from localStorage:', error);
      if (error instanceof CorkReceivedError) throw error;
      throw new CorkReceivedError('Failed to read data from storage', 'STORAGE_READ_ERROR');
    }
  },

  set: (data: CorkReceivedSheet[]): void => {
    try {
      if (typeof window === 'undefined') {
        console.log('Window is undefined, cannot save cork received sheets to localStorage');
        return;
      }
      
      // Check if localStorage is available
      try {
        const test = '__localStorage_test__';
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
      } catch (e) {
        console.error('localStorage is not available:', e);
        throw new CorkReceivedError('localStorage is not available. Check browser settings.', 'STORAGE_UNAVAILABLE');
      }
      
      console.log('Saving cork received sheets to localStorage:', data);
      const jsonString = JSON.stringify(data);
      localStorage.setItem(STORAGE_KEY, jsonString);
      console.log('Successfully saved cork received sheets to localStorage');
      
      // Verify it was saved
      const verify = localStorage.getItem(STORAGE_KEY);
      console.log('Verification - saved cork received data:', verify);
    } catch (error) {
      console.error('Error writing cork received sheets to localStorage:', error);
      if (error instanceof CorkReceivedError) throw error;
      throw new CorkReceivedError('Failed to write data to storage', 'STORAGE_WRITE_ERROR');
    }
  },

  clear: (): void => {
    try {
      if (typeof window === 'undefined') return;
      
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing cork received sheets localStorage:', error);
      throw new CorkReceivedError('Failed to clear storage', 'STORAGE_CLEAR_ERROR');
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
export interface ICorkReceivedService {
  getAll(): Promise<CorkReceivedSheet[]>;
  getById(id: string): Promise<CorkReceivedSheet | null>;
  create(data: CreateCorkReceivedData): Promise<CorkReceivedSheet>;
  update(id: string, data: UpdateCorkReceivedData): Promise<CorkReceivedSheet>;
  delete(id: string): Promise<void>;
  search(query: string): Promise<CorkReceivedSheet[]>;
  filterByStatus(status: 'all' | 'Active' | 'Inactive'): Promise<CorkReceivedSheet[]>;
}

// LocalStorage Implementation
class LocalStorageCorkReceivedService implements ICorkReceivedService {
  
  async getAll(): Promise<CorkReceivedSheet[]> {
    try {
      const data = storage.get();
      return data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } catch (error) {
      throw error;
    }
  }

  async getById(id: string): Promise<CorkReceivedSheet | null> {
    try {
      const data = storage.get();
      return data.find(item => item.id === id) || null;
    } catch (error) {
      throw error;
    }
  }

  async create(data: CreateCorkReceivedData): Promise<CorkReceivedSheet> {
    try {
      console.log('Creating new cork received sheet with data:', data);
      const currentData = storage.get();
      console.log('Current cork received data from storage:', currentData);
      
      const newSheet: CorkReceivedSheet = {
        ...data,
        id: generateId(),
        createdAt: now(),
        updatedAt: now(),
      };

      console.log('New cork received sheet created:', newSheet);
      const updatedData = [newSheet, ...currentData];
      console.log('Updated cork received data array:', updatedData);
      
      storage.set(updatedData);
      console.log('Create cork received sheet operation completed successfully');

      return newSheet;
    } catch (error) {
      console.error('Error in create cork received sheet function:', error);
      throw error;
    }
  }

  async update(id: string, data: UpdateCorkReceivedData): Promise<CorkReceivedSheet> {
    try {
      const currentData = storage.get();
      const index = currentData.findIndex(item => item.id === id);
      
      if (index === -1) {
        throw new CorkReceivedError('Cork received sheet not found', 'NOT_FOUND');
      }

      const updatedSheet: CorkReceivedSheet = {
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
        throw new CorkReceivedError('Cork received sheet not found', 'NOT_FOUND');
      }

      storage.set(filteredData);
    } catch (error) {
      throw error;
    }
  }

  async search(query: string): Promise<CorkReceivedSheet[]> {
    try {
      const data = storage.get();
      const normalizedQuery = query.trim().toLowerCase();
      
      if (!normalizedQuery) return data;

      return data.filter(item => {
        const searchableText = [
          item.formNumber,
          item.date,
          item.receivedBy,
          ...item.entries.map(entry => entry.supplier),
          ...item.entries.map(entry => entry.corkGrade),
        ].filter(Boolean).join(' ').toLowerCase();

        return searchableText.includes(normalizedQuery);
      });
    } catch (error) {
      throw error;
    }
  }

  async filterByStatus(status: 'all' | 'Active' | 'Inactive'): Promise<CorkReceivedSheet[]> {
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
export const corkReceivedService = new LocalStorageCorkReceivedService();

// Utility functions for common operations
export const corkReceivedUtils = {
  // Export data to JSON
  exportData: async (): Promise<string> => {
    try {
      const data = await corkReceivedService.getAll();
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
        throw new CorkReceivedError('Invalid data format', 'INVALID_FORMAT');
      }

      for (const item of data) {
        if (item.id && item.date && item.formNumber && Array.isArray(item.entries)) {
          // Remove id and timestamps as they'll be auto-generated
          const { id, createdAt, updatedAt, ...createData } = item;
          await corkReceivedService.create(createData);
        }
      }
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new CorkReceivedError('Invalid JSON format', 'INVALID_JSON');
      }
      throw error;
    }
  },

  // Clear all data
  clearAllData: async (): Promise<void> => {
    try {
      const allData = await corkReceivedService.getAll();
      for (const item of allData) {
        await corkReceivedService.delete(item.id);
      }
    } catch (error) {
      throw error;
    }
  },
};