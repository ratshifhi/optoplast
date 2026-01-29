// Oil & Water Trap Check Data Service
// Similar structure to other form services

export type OilWaterTrapEntry = {
  dayOfWeek: string; // Monday, Tuesday, Wednesday, Thursday, Friday
  // Days 1-27 of the month
  day1: string;
  day2: string;
  day3: string;
  day4: string;
  day5: string;
  day6: string;
  day7: string;
  day8: string;
  day9: string;
  day10: string;
  day11: string;
  day12: string;
  day13: string;
  day14: string;
  day15: string;
  day16: string;
  day17: string;
  day18: string;
  day19: string;
  day20: string;
  day21: string;
  day22: string;
  day23: string;
  day24: string;
  day25: string;
  day26: string;
  day27: string;
  checkedBy: string;
};

export type OilWaterTrapCheck = {
  id: string;
  formNumber: string; // F-02-03-08
  revision: string; // Rev 0
  date: string; // Date field
  month: string; // Current month/year
  email?: string; // Email field for PDF reports
  entries: OilWaterTrapEntry[];
  status: 'Active' | 'Inactive';
  createdAt: string;
  updatedAt: string;
};

export type CreateOilWaterTrapData = Omit<OilWaterTrapCheck, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateOilWaterTrapData = Partial<CreateOilWaterTrapData>;

// Error handling utility
export class OilWaterTrapError extends Error {
  constructor(message: string, public code: string) {
    super(message);
    this.name = 'OilWaterTrapError';
  }
}

// Storage key for localStorage
const STORAGE_KEY = 'oil_water_trap_checks';

// Default days of the week
export const DEFAULT_DAYS_OF_WEEK: Omit<OilWaterTrapEntry, 'day1' | 'day2' | 'day3' | 'day4' | 'day5' | 'day6' | 'day7' | 'day8' | 'day9' | 'day10' | 'day11' | 'day12' | 'day13' | 'day14' | 'day15' | 'day16' | 'day17' | 'day18' | 'day19' | 'day20' | 'day21' | 'day22' | 'day23' | 'day24' | 'day25' | 'day26' | 'day27' | 'checkedBy'>[] = [
  { dayOfWeek: 'Monday' },
  { dayOfWeek: 'Tuesday' },
  { dayOfWeek: 'Wednesday' },
  { dayOfWeek: 'Thursday' },
  { dayOfWeek: 'Friday' },
  { dayOfWeek: 'Monday' },
  { dayOfWeek: 'Tuesday' },
  { dayOfWeek: 'Wednesday' },
  { dayOfWeek: 'Thursday' },
  { dayOfWeek: 'Friday' },
  { dayOfWeek: 'Monday' },
  { dayOfWeek: 'Tuesday' },
  { dayOfWeek: 'Wednesday' },
  { dayOfWeek: 'Thursday' },
  { dayOfWeek: 'Friday' },
  { dayOfWeek: 'Monday' },
  { dayOfWeek: 'Tuesday' },
  { dayOfWeek: 'Wednesday' },
  { dayOfWeek: 'Thursday' },
  { dayOfWeek: 'Friday' },
  { dayOfWeek: 'Monday' },
];

// Utility functions for localStorage operations
const storage = {
  get: (): OilWaterTrapCheck[] => {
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
        throw new OilWaterTrapError('localStorage is not available. Check browser settings.', 'STORAGE_UNAVAILABLE');
      }
      
      console.log('Reading oil water trap checks from localStorage with key:', STORAGE_KEY);
      const data = localStorage.getItem(STORAGE_KEY);
      console.log('Raw oil water trap data from localStorage:', data);
      
      if (!data) {
        console.log('No oil water trap data found in localStorage, returning empty array');
        return [];
      }
      
      const parsed = JSON.parse(data);
      console.log('Parsed oil water trap data:', parsed);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error('Error reading oil water trap checks from localStorage:', error);
      if (error instanceof OilWaterTrapError) throw error;
      throw new OilWaterTrapError('Failed to read data from storage', 'STORAGE_READ_ERROR');
    }
  },

  set: (data: OilWaterTrapCheck[]): void => {
    try {
      if (typeof window === 'undefined') {
        console.log('Window is undefined, cannot save oil water trap checks to localStorage');
        return;
      }
      
      // Check if localStorage is available
      try {
        const test = '__localStorage_test__';
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
      } catch (e) {
        console.error('localStorage is not available:', e);
        throw new OilWaterTrapError('localStorage is not available. Check browser settings.', 'STORAGE_UNAVAILABLE');
      }
      
      console.log('Saving oil water trap checks to localStorage:', data);
      const jsonString = JSON.stringify(data);
      localStorage.setItem(STORAGE_KEY, jsonString);
      console.log('Successfully saved oil water trap checks to localStorage');
      
      // Verify it was saved
      const verify = localStorage.getItem(STORAGE_KEY);
      console.log('Verification - saved oil water trap data:', verify);
    } catch (error) {
      console.error('Error writing oil water trap checks to localStorage:', error);
      if (error instanceof OilWaterTrapError) throw error;
      throw new OilWaterTrapError('Failed to write data to storage', 'STORAGE_WRITE_ERROR');
    }
  },

  clear: (): void => {
    try {
      if (typeof window === 'undefined') return;
      
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing oil water trap checks localStorage:', error);
      throw new OilWaterTrapError('Failed to clear storage', 'STORAGE_CLEAR_ERROR');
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
export interface IOilWaterTrapService {
  getAll(): Promise<OilWaterTrapCheck[]>;
  getById(id: string): Promise<OilWaterTrapCheck | null>;
  create(data: CreateOilWaterTrapData): Promise<OilWaterTrapCheck>;
  update(id: string, data: UpdateOilWaterTrapData): Promise<OilWaterTrapCheck>;
  delete(id: string): Promise<void>;
  search(query: string): Promise<OilWaterTrapCheck[]>;
  filterByStatus(status: 'all' | 'Active' | 'Inactive'): Promise<OilWaterTrapCheck[]>;
}

// LocalStorage Implementation
class LocalStorageOilWaterTrapService implements IOilWaterTrapService {
  
  async getAll(): Promise<OilWaterTrapCheck[]> {
    try {
      const data = storage.get();
      return data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } catch (error) {
      throw error;
    }
  }

  async getById(id: string): Promise<OilWaterTrapCheck | null> {
    try {
      const data = storage.get();
      return data.find(item => item.id === id) || null;
    } catch (error) {
      throw error;
    }
  }

  async create(data: CreateOilWaterTrapData): Promise<OilWaterTrapCheck> {
    try {
      console.log('Creating new oil water trap check with data:', data);
      const currentData = storage.get();
      console.log('Current oil water trap data from storage:', currentData);
      
      const newCheck: OilWaterTrapCheck = {
        ...data,
        id: generateId(),
        createdAt: now(),
        updatedAt: now(),
      };

      console.log('New oil water trap check created:', newCheck);
      const updatedData = [newCheck, ...currentData];
      console.log('Updated oil water trap data array:', updatedData);
      
      storage.set(updatedData);
      console.log('Create oil water trap check operation completed successfully');

      return newCheck;
    } catch (error) {
      console.error('Error in create oil water trap check function:', error);
      throw error;
    }
  }

  async update(id: string, data: UpdateOilWaterTrapData): Promise<OilWaterTrapCheck> {
    try {
      const currentData = storage.get();
      const index = currentData.findIndex(item => item.id === id);
      
      if (index === -1) {
        throw new OilWaterTrapError('Oil water trap check not found', 'NOT_FOUND');
      }

      const updatedCheck: OilWaterTrapCheck = {
        ...currentData[index],
        ...data,
        id, // Ensure ID doesn't change
        updatedAt: now(),
      };

      currentData[index] = updatedCheck;
      storage.set(currentData);

      return updatedCheck;
    } catch (error) {
      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    try {
      const currentData = storage.get();
      const filteredData = currentData.filter(item => item.id !== id);
      
      if (filteredData.length === currentData.length) {
        throw new OilWaterTrapError('Oil water trap check not found', 'NOT_FOUND');
      }

      storage.set(filteredData);
    } catch (error) {
      throw error;
    }
  }

  async search(query: string): Promise<OilWaterTrapCheck[]> {
    try {
      const data = storage.get();
      const normalizedQuery = query.trim().toLowerCase();
      
      if (!normalizedQuery) return data;

      return data.filter(item => {
        const searchableText = [
          item.formNumber,
          item.date,
          item.month,
          ...item.entries.map(entry => entry.dayOfWeek),
          ...item.entries.map(entry => entry.checkedBy),
        ].filter(Boolean).join(' ').toLowerCase();

        return searchableText.includes(normalizedQuery);
      });
    } catch (error) {
      throw error;
    }
  }

  async filterByStatus(status: 'all' | 'Active' | 'Inactive'): Promise<OilWaterTrapCheck[]> {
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
export const oilWaterTrapService = new LocalStorageOilWaterTrapService();

// Utility functions for common operations
export const oilWaterTrapUtils = {
  // Export data to JSON
  exportData: async (): Promise<string> => {
    try {
      const data = await oilWaterTrapService.getAll();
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
        throw new OilWaterTrapError('Invalid data format', 'INVALID_FORMAT');
      }

      for (const item of data) {
        if (item.id && item.date && item.formNumber && Array.isArray(item.entries)) {
          // Remove id and timestamps as they'll be auto-generated
          const { id, createdAt, updatedAt, ...createData } = item;
          await oilWaterTrapService.create(createData);
        }
      }
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new OilWaterTrapError('Invalid JSON format', 'INVALID_JSON');
      }
      throw error;
    }
  },

  // Clear all data
  clearAllData: async (): Promise<void> => {
    try {
      const allData = await oilWaterTrapService.getAll();
      for (const item of allData) {
        await oilWaterTrapService.delete(item.id);
      }
    } catch (error) {
      throw error;
    }
  },

  // Initialize default entries
  initializeDefaultEntries: (): OilWaterTrapEntry[] => {
    return DEFAULT_DAYS_OF_WEEK.map(item => ({
      ...item,
      day1: '',
      day2: '',
      day3: '',
      day4: '',
      day5: '',
      day6: '',
      day7: '',
      day8: '',
      day9: '',
      day10: '',
      day11: '',
      day12: '',
      day13: '',
      day14: '',
      day15: '',
      day16: '',
      day17: '',
      day18: '',
      day19: '',
      day20: '',
      day21: '',
      day22: '',
      day23: '',
      day24: '',
      day25: '',
      day26: '',
      day27: '',
      checkedBy: '',
    }));
  },

  // Calculate completion percentage for an entry
  calculateCompletionPercentage: (entry: OilWaterTrapEntry): number => {
    const totalFields = 27; // 27 days
    const completedFields = [
      entry.day1, entry.day2, entry.day3, entry.day4, entry.day5, entry.day6, entry.day7,
      entry.day8, entry.day9, entry.day10, entry.day11, entry.day12, entry.day13, entry.day14,
      entry.day15, entry.day16, entry.day17, entry.day18, entry.day19, entry.day20, entry.day21,
      entry.day22, entry.day23, entry.day24, entry.day25, entry.day26, entry.day27,
    ].filter(field => field && field.trim()).length;
    
    return Math.round((completedFields / totalFields) * 100);
  },

  // Calculate overall completion percentage for a check
  calculateOverallCompletion: (entries: OilWaterTrapEntry[]): number => {
    if (entries.length === 0) return 0;
    
    const totalPercentage = entries.reduce((sum, entry) => {
      return sum + oilWaterTrapUtils.calculateCompletionPercentage(entry);
    }, 0);
    
    return Math.round(totalPercentage / entries.length);
  },

  // Get days in current month
  getDaysInMonth: (year: number, month: number): number => {
    return new Date(year, month, 0).getDate();
  },

  // Generate day columns for current month
  generateDayColumns: (year?: number, month?: number): number[] => {
    const currentYear = year || new Date().getFullYear();
    const currentMonth = month || new Date().getMonth() + 1;
    const daysInMonth = oilWaterTrapUtils.getDaysInMonth(currentYear, currentMonth);
    
    return Array.from({ length: Math.min(daysInMonth, 27) }, (_, i) => i + 1);
  },
};