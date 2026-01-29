// Cleaning Record Data Service
// Similar structure to other form services

export type CleaningRecordEntry = {
  area: string;
  frequency: string;
  // Week 1
  week1Mon: string;
  week1Tues: string;
  week1Wed: string;
  week1Thurs: string;
  week1Fri: string;
  // Week 2
  week2Mon: string;
  week2Tues: string;
  week2Wed: string;
  week2Thurs: string;
  week2Fri: string;
  // Week 3
  week3Mon: string;
  week3Tues: string;
  week3Wed: string;
  week3Thurs: string;
  week3Fri: string;
};

export type CleaningRecord = {
  id: string;
  formNumber: string; // F-02-04-14
  revision: string; // Rev 1
  date: string; // DATE: 2026
  dateValue: string; // 10/1/2025
  byKValentyn: string; // By: K.Valentyn
  email?: string; // Email field for PDF reports
  entries: CleaningRecordEntry[];
  cleanerName: string;
  cleanerInitial: string;
  checkedBy: string;
  status: 'Active' | 'Inactive';
  createdAt: string;
  updatedAt: string;
};

export type CreateCleaningRecordData = Omit<CleaningRecord, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateCleaningRecordData = Partial<CreateCleaningRecordData>;

// Error handling utility
export class CleaningRecordError extends Error {
  constructor(message: string, public code: string) {
    super(message);
    this.name = 'CleaningRecordError';
  }
}

// Storage key for localStorage
const STORAGE_KEY = 'cleaning_records';

// Default cleaning areas and frequencies
export const DEFAULT_CLEANING_AREAS: Omit<CleaningRecordEntry, 'week1Mon' | 'week1Tues' | 'week1Wed' | 'week1Thurs' | 'week1Fri' | 'week2Mon' | 'week2Tues' | 'week2Wed' | 'week2Thurs' | 'week2Fri' | 'week3Mon' | 'week3Tues' | 'week3Wed' | 'week3Thurs' | 'week3Fri'>[] = [
  // ASSEMBLY AREA
  { area: 'Toilets (x4)', frequency: 'DAILY' },
  { area: 'Production Floors', frequency: 'DAILY' },
  { area: 'Cloakroom', frequency: '2x PER WEEK' },
  { area: 'Finished Good Stores', frequency: 'WEEKLY' },
  { area: 'Raw Material Stores', frequency: 'WEEKLY' },
  { area: 'Sub assembly Stores', frequency: 'WEEKLY' },
  { area: 'Foilers', frequency: 'WEEKLY' },
  { area: 'Workshop Area', frequency: 'WEEKLY' },
  { area: 'Container Floor Inside', frequency: 'WEEKLY' },
  { area: 'Container Outside', frequency: 'Monthly' },
  { area: 'Offices', frequency: 'WEEKLY' },
  { area: 'Container 2', frequency: 'WEEKLY' },
  { area: 'Mould shelving', frequency: 'MONTHLY' },
  { area: 'Window Sills', frequency: 'EVERY 2 MONTHS' },
  
  // MACHINE AREA
  { area: 'Toilets (x3)', frequency: 'DAILY' },
  { area: 'Production Floors', frequency: 'DAILY' },
  { area: 'Machine cleaning', frequency: 'DAILY' },
  { area: 'Regrind Room', frequency: 'WEEKLY' },
  { area: 'Container Outside', frequency: 'Monthly' },
  { area: 'Offices', frequency: 'WEEKLY' },
  { area: 'Container 2', frequency: 'WEEKLY' },
  { area: 'Mould shelving', frequency: 'MONTHLY' },
  { area: 'Window Sills', frequency: 'EVERY 2 MONTHS' },
  { area: 'Toilets (x3)', frequency: 'DAILY' },
  { area: 'Production Floors', frequency: 'DAILY' },
  { area: 'Machine cleaning', frequency: 'DAILY' },
  { area: 'Regrind Room', frequency: 'WEEKLY' },
  { area: 'Offices', frequency: 'WEEKLY' },
  { area: 'Cloakroom', frequency: '2x PER WEEK' },
  { area: 'Workshop area', frequency: 'EVERY 2 WEEKS' },
  { area: 'Mould shelving', frequency: 'MONTHLY' },
  { area: 'Window Sills', frequency: 'EVERY 2 MONTHS' },
];

// Utility functions for localStorage operations
const storage = {
  get: (): CleaningRecord[] => {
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
        throw new CleaningRecordError('localStorage is not available. Check browser settings.', 'STORAGE_UNAVAILABLE');
      }
      
      console.log('Reading cleaning records from localStorage with key:', STORAGE_KEY);
      const data = localStorage.getItem(STORAGE_KEY);
      console.log('Raw cleaning record data from localStorage:', data);
      
      if (!data) {
        console.log('No cleaning record data found in localStorage, returning empty array');
        return [];
      }
      
      const parsed = JSON.parse(data);
      console.log('Parsed cleaning record data:', parsed);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error('Error reading cleaning records from localStorage:', error);
      if (error instanceof CleaningRecordError) throw error;
      throw new CleaningRecordError('Failed to read data from storage', 'STORAGE_READ_ERROR');
    }
  },

  set: (data: CleaningRecord[]): void => {
    try {
      if (typeof window === 'undefined') {
        console.log('Window is undefined, cannot save cleaning records to localStorage');
        return;
      }
      
      // Check if localStorage is available
      try {
        const test = '__localStorage_test__';
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
      } catch (e) {
        console.error('localStorage is not available:', e);
        throw new CleaningRecordError('localStorage is not available. Check browser settings.', 'STORAGE_UNAVAILABLE');
      }
      
      console.log('Saving cleaning records to localStorage:', data);
      const jsonString = JSON.stringify(data);
      localStorage.setItem(STORAGE_KEY, jsonString);
      console.log('Successfully saved cleaning records to localStorage');
      
      // Verify it was saved
      const verify = localStorage.getItem(STORAGE_KEY);
      console.log('Verification - saved cleaning record data:', verify);
    } catch (error) {
      console.error('Error writing cleaning records to localStorage:', error);
      if (error instanceof CleaningRecordError) throw error;
      throw new CleaningRecordError('Failed to write data to storage', 'STORAGE_WRITE_ERROR');
    }
  },

  clear: (): void => {
    try {
      if (typeof window === 'undefined') return;
      
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing cleaning records localStorage:', error);
      throw new CleaningRecordError('Failed to clear storage', 'STORAGE_CLEAR_ERROR');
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
export interface ICleaningRecordService {
  getAll(): Promise<CleaningRecord[]>;
  getById(id: string): Promise<CleaningRecord | null>;
  create(data: CreateCleaningRecordData): Promise<CleaningRecord>;
  update(id: string, data: UpdateCleaningRecordData): Promise<CleaningRecord>;
  delete(id: string): Promise<void>;
  search(query: string): Promise<CleaningRecord[]>;
  filterByStatus(status: 'all' | 'Active' | 'Inactive'): Promise<CleaningRecord[]>;
}

// LocalStorage Implementation
class LocalStorageCleaningRecordService implements ICleaningRecordService {
  
  async getAll(): Promise<CleaningRecord[]> {
    try {
      const data = storage.get();
      return data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } catch (error) {
      throw error;
    }
  }

  async getById(id: string): Promise<CleaningRecord | null> {
    try {
      const data = storage.get();
      return data.find(item => item.id === id) || null;
    } catch (error) {
      throw error;
    }
  }

  async create(data: CreateCleaningRecordData): Promise<CleaningRecord> {
    try {
      console.log('Creating new cleaning record with data:', data);
      const currentData = storage.get();
      console.log('Current cleaning record data from storage:', currentData);
      
      const newRecord: CleaningRecord = {
        ...data,
        id: generateId(),
        createdAt: now(),
        updatedAt: now(),
      };

      console.log('New cleaning record created:', newRecord);
      const updatedData = [newRecord, ...currentData];
      console.log('Updated cleaning record data array:', updatedData);
      
      storage.set(updatedData);
      console.log('Create cleaning record operation completed successfully');

      return newRecord;
    } catch (error) {
      console.error('Error in create cleaning record function:', error);
      throw error;
    }
  }

  async update(id: string, data: UpdateCleaningRecordData): Promise<CleaningRecord> {
    try {
      const currentData = storage.get();
      const index = currentData.findIndex(item => item.id === id);
      
      if (index === -1) {
        throw new CleaningRecordError('Cleaning record not found', 'NOT_FOUND');
      }

      const updatedRecord: CleaningRecord = {
        ...currentData[index],
        ...data,
        id, // Ensure ID doesn't change
        updatedAt: now(),
      };

      currentData[index] = updatedRecord;
      storage.set(currentData);

      return updatedRecord;
    } catch (error) {
      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    try {
      const currentData = storage.get();
      const filteredData = currentData.filter(item => item.id !== id);
      
      if (filteredData.length === currentData.length) {
        throw new CleaningRecordError('Cleaning record not found', 'NOT_FOUND');
      }

      storage.set(filteredData);
    } catch (error) {
      throw error;
    }
  }

  async search(query: string): Promise<CleaningRecord[]> {
    try {
      const data = storage.get();
      const normalizedQuery = query.trim().toLowerCase();
      
      if (!normalizedQuery) return data;

      return data.filter(item => {
        const searchableText = [
          item.formNumber,
          item.date,
          item.dateValue,
          item.byKValentyn,
          item.cleanerName,
          item.checkedBy,
          ...item.entries.map(entry => entry.area),
          ...item.entries.map(entry => entry.frequency),
        ].filter(Boolean).join(' ').toLowerCase();

        return searchableText.includes(normalizedQuery);
      });
    } catch (error) {
      throw error;
    }
  }

  async filterByStatus(status: 'all' | 'Active' | 'Inactive'): Promise<CleaningRecord[]> {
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
export const cleaningRecordService = new LocalStorageCleaningRecordService();

// Utility functions for common operations
export const cleaningRecordUtils = {
  // Export data to JSON
  exportData: async (): Promise<string> => {
    try {
      const data = await cleaningRecordService.getAll();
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
        throw new CleaningRecordError('Invalid data format', 'INVALID_FORMAT');
      }

      for (const item of data) {
        if (item.id && item.date && item.formNumber && Array.isArray(item.entries)) {
          // Remove id and timestamps as they'll be auto-generated
          const { id, createdAt, updatedAt, ...createData } = item;
          await cleaningRecordService.create(createData);
        }
      }
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new CleaningRecordError('Invalid JSON format', 'INVALID_JSON');
      }
      throw error;
    }
  },

  // Clear all data
  clearAllData: async (): Promise<void> => {
    try {
      const allData = await cleaningRecordService.getAll();
      for (const item of allData) {
        await cleaningRecordService.delete(item.id);
      }
    } catch (error) {
      throw error;
    }
  },

  // Initialize default entries
  initializeDefaultEntries: (): CleaningRecordEntry[] => {
    return DEFAULT_CLEANING_AREAS.map(item => ({
      ...item,
      week1Mon: '',
      week1Tues: '',
      week1Wed: '',
      week1Thurs: '',
      week1Fri: '',
      week2Mon: '',
      week2Tues: '',
      week2Wed: '',
      week2Thurs: '',
      week2Fri: '',
      week3Mon: '',
      week3Tues: '',
      week3Wed: '',
      week3Thurs: '',
      week3Fri: '',
    }));
  },

  // Calculate completion percentage for an entry
  calculateCompletionPercentage: (entry: CleaningRecordEntry): number => {
    const totalFields = 15; // 3 weeks × 5 days
    const completedFields = [
      entry.week1Mon, entry.week1Tues, entry.week1Wed, entry.week1Thurs, entry.week1Fri,
      entry.week2Mon, entry.week2Tues, entry.week2Wed, entry.week2Thurs, entry.week2Fri,
      entry.week3Mon, entry.week3Tues, entry.week3Wed, entry.week3Thurs, entry.week3Fri,
    ].filter(field => field && field.trim()).length;
    
    return Math.round((completedFields / totalFields) * 100);
  },

  // Calculate overall completion percentage for a record
  calculateOverallCompletion: (entries: CleaningRecordEntry[]): number => {
    if (entries.length === 0) return 0;
    
    const totalPercentage = entries.reduce((sum, entry) => {
      return sum + cleaningRecordUtils.calculateCompletionPercentage(entry);
    }, 0);
    
    return Math.round(totalPercentage / entries.length);
  },
};