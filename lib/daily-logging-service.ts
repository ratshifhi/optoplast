// Daily Logging in FSMS Container Data Service
// Similar structure to other form services

export type DailyLoggingEntry = {
  date: string;
  bladesIssued: string;
  bladesReturned: string;
  amTemp: string;
  pmTemp: string;
  anyPestSightings: string;
  glueGunsOperational: string;
  anyLostDressings: string;
  allComponentsStored: string;
  recordedBy: string;
};

export type DailyLoggingSheet = {
  id: string;
  formNumber: string; // F-05-01-14
  revision: string; // REV 03
  date: string; // DATE 27/03/23
  month: string; // FOR MONTH (MM/YY)
  byGHector: string; // BY: G Hector
  email?: string; // Email field for PDF reports
  entries: DailyLoggingEntry[];
  status: 'Active' | 'Inactive';
  createdAt: string;
  updatedAt: string;
};

export type CreateDailyLoggingData = Omit<DailyLoggingSheet, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateDailyLoggingData = Partial<CreateDailyLoggingData>;

// Error handling utility
export class DailyLoggingError extends Error {
  constructor(message: string, public code: string) {
    super(message);
    this.name = 'DailyLoggingError';
  }
}

// Storage key for localStorage
const STORAGE_KEY = 'daily_logging_sheets';

// Utility functions for localStorage operations
const storage = {
  get: (): DailyLoggingSheet[] => {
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
        throw new DailyLoggingError('localStorage is not available. Check browser settings.', 'STORAGE_UNAVAILABLE');
      }
      
      console.log('Reading daily logging sheets from localStorage with key:', STORAGE_KEY);
      const data = localStorage.getItem(STORAGE_KEY);
      console.log('Raw daily logging data from localStorage:', data);
      
      if (!data) {
        console.log('No daily logging data found in localStorage, returning empty array');
        return [];
      }
      
      const parsed = JSON.parse(data);
      console.log('Parsed daily logging data:', parsed);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error('Error reading daily logging sheets from localStorage:', error);
      if (error instanceof DailyLoggingError) throw error;
      throw new DailyLoggingError('Failed to read data from storage', 'STORAGE_READ_ERROR');
    }
  },

  set: (data: DailyLoggingSheet[]): void => {
    try {
      if (typeof window === 'undefined') {
        console.log('Window is undefined, cannot save daily logging sheets to localStorage');
        return;
      }
      
      // Check if localStorage is available
      try {
        const test = '__localStorage_test__';
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
      } catch (e) {
        console.error('localStorage is not available:', e);
        throw new DailyLoggingError('localStorage is not available. Check browser settings.', 'STORAGE_UNAVAILABLE');
      }
      
      console.log('Saving daily logging sheets to localStorage:', data);
      const jsonString = JSON.stringify(data);
      localStorage.setItem(STORAGE_KEY, jsonString);
      console.log('Successfully saved daily logging sheets to localStorage');
      
      // Verify it was saved
      const verify = localStorage.getItem(STORAGE_KEY);
      console.log('Verification - saved daily logging data:', verify);
    } catch (error) {
      console.error('Error writing daily logging sheets to localStorage:', error);
      if (error instanceof DailyLoggingError) throw error;
      throw new DailyLoggingError('Failed to write data to storage', 'STORAGE_WRITE_ERROR');
    }
  },

  clear: (): void => {
    try {
      if (typeof window === 'undefined') return;
      
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing daily logging sheets localStorage:', error);
      throw new DailyLoggingError('Failed to clear storage', 'STORAGE_CLEAR_ERROR');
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
export interface IDailyLoggingService {
  getAll(): Promise<DailyLoggingSheet[]>;
  getById(id: string): Promise<DailyLoggingSheet | null>;
  create(data: CreateDailyLoggingData): Promise<DailyLoggingSheet>;
  update(id: string, data: UpdateDailyLoggingData): Promise<DailyLoggingSheet>;
  delete(id: string): Promise<void>;
  search(query: string): Promise<DailyLoggingSheet[]>;
  filterByStatus(status: 'all' | 'Active' | 'Inactive'): Promise<DailyLoggingSheet[]>;
}

// LocalStorage Implementation
class LocalStorageDailyLoggingService implements IDailyLoggingService {
  
  async getAll(): Promise<DailyLoggingSheet[]> {
    try {
      const data = storage.get();
      return data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } catch (error) {
      throw error;
    }
  }

  async getById(id: string): Promise<DailyLoggingSheet | null> {
    try {
      const data = storage.get();
      return data.find(item => item.id === id) || null;
    } catch (error) {
      throw error;
    }
  }

  async create(data: CreateDailyLoggingData): Promise<DailyLoggingSheet> {
    try {
      console.log('Creating new daily logging sheet with data:', data);
      const currentData = storage.get();
      console.log('Current daily logging data from storage:', currentData);
      
      const newSheet: DailyLoggingSheet = {
        ...data,
        id: generateId(),
        createdAt: now(),
        updatedAt: now(),
      };

      console.log('New daily logging sheet created:', newSheet);
      const updatedData = [newSheet, ...currentData];
      console.log('Updated daily logging data array:', updatedData);
      
      storage.set(updatedData);
      console.log('Create daily logging sheet operation completed successfully');

      return newSheet;
    } catch (error) {
      console.error('Error in create daily logging sheet function:', error);
      throw error;
    }
  }

  async update(id: string, data: UpdateDailyLoggingData): Promise<DailyLoggingSheet> {
    try {
      const currentData = storage.get();
      const index = currentData.findIndex(item => item.id === id);
      
      if (index === -1) {
        throw new DailyLoggingError('Daily logging sheet not found', 'NOT_FOUND');
      }

      const updatedSheet: DailyLoggingSheet = {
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
        throw new DailyLoggingError('Daily logging sheet not found', 'NOT_FOUND');
      }

      storage.set(filteredData);
    } catch (error) {
      throw error;
    }
  }

  async search(query: string): Promise<DailyLoggingSheet[]> {
    try {
      const data = storage.get();
      const normalizedQuery = query.trim().toLowerCase();
      
      if (!normalizedQuery) return data;

      return data.filter(item => {
        const searchableText = [
          item.formNumber,
          item.month,
          item.byGHector,
          ...item.entries.map(entry => entry.recordedBy),
        ].filter(Boolean).join(' ').toLowerCase();

        return searchableText.includes(normalizedQuery);
      });
    } catch (error) {
      throw error;
    }
  }

  async filterByStatus(status: 'all' | 'Active' | 'Inactive'): Promise<DailyLoggingSheet[]> {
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
export const dailyLoggingService = new LocalStorageDailyLoggingService();

// Utility functions for common operations
export const dailyLoggingUtils = {
  // Export data to JSON
  exportData: async (): Promise<string> => {
    try {
      const data = await dailyLoggingService.getAll();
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
        throw new DailyLoggingError('Invalid data format', 'INVALID_FORMAT');
      }

      for (const item of data) {
        if (item.id && item.month && item.formNumber && Array.isArray(item.entries)) {
          // Remove id and timestamps as they'll be auto-generated
          const { id, createdAt, updatedAt, ...createData } = item;
          await dailyLoggingService.create(createData);
        }
      }
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new DailyLoggingError('Invalid JSON format', 'INVALID_JSON');
      }
      throw error;
    }
  },

  // Clear all data
  clearAllData: async (): Promise<void> => {
    try {
      const allData = await dailyLoggingService.getAll();
      for (const item of allData) {
        await dailyLoggingService.delete(item.id);
      }
    } catch (error) {
      throw error;
    }
  },
};