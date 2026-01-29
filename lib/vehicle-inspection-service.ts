// Vehicle Inspection & Wash Sheet Data Service
// Similar structure to other form services

export type VehicleInspectionEntry = {
  category: 'EXTERIOR' | 'INTERIOR';
  item: string;
  jan: string;
  feb: string;
  march: string;
  april: string;
  may: string;
  june: string;
  july: string;
  aug: string;
  sept: string;
  oct: string;
  nov: string;
  dec: string;
};

export type VehicleInspectionSheet = {
  id: string;
  formNumber: string; // F-02-03-04
  revision: string; // Rev 1
  year: string; // YEAR 2025
  byKValentyn: string; // By | By K.Valentyn 2025
  completedBy: string;
  completedDate: string;
  washCompletedBy: string;
  washCompletedDate: string;
  email?: string; // Email field for PDF reports
  entries: VehicleInspectionEntry[];
  status: 'Active' | 'Inactive';
  createdAt: string;
  updatedAt: string;
};

export type CreateVehicleInspectionData = Omit<VehicleInspectionSheet, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateVehicleInspectionData = Partial<CreateVehicleInspectionData>;

// Error handling utility
export class VehicleInspectionError extends Error {
  constructor(message: string, public code: string) {
    super(message);
    this.name = 'VehicleInspectionError';
  }
}

// Storage key for localStorage
const STORAGE_KEY = 'vehicle_inspection_sheets';

// Default inspection items
export const DEFAULT_INSPECTION_ITEMS: Omit<VehicleInspectionEntry, 'jan' | 'feb' | 'march' | 'april' | 'may' | 'june' | 'july' | 'aug' | 'sept' | 'oct' | 'nov' | 'dec'>[] = [
  // EXTERIOR items
  { category: 'EXTERIOR', item: 'Headlights' },
  { category: 'EXTERIOR', item: 'Indicators' },
  { category: 'EXTERIOR', item: 'Bumpers' },
  { category: 'EXTERIOR', item: 'Doors work & lock' },
  { category: 'EXTERIOR', item: 'Windscreen' },
  { category: 'EXTERIOR', item: 'Wipers' },
  { category: 'EXTERIOR', item: 'Windows' },
  { category: 'EXTERIOR', item: 'Mirrors undamaged' },
  { category: 'EXTERIOR', item: 'Rear lights' },
  { category: 'EXTERIOR', item: 'Tint & appearance' },
  
  // INTERIOR items
  { category: 'INTERIOR', item: 'Foot brake' },
  { category: 'INTERIOR', item: 'Hand brake' },
  { category: 'INTERIOR', item: 'Clutch' },
  { category: 'INTERIOR', item: 'Gear Box' },
  { category: 'INTERIOR', item: 'Mirror' },
  { category: 'INTERIOR', item: 'Steering wheel' },
  { category: 'INTERIOR', item: 'Horn working' },
  { category: 'INTERIOR', item: 'Instrumentation operation' },
  { category: 'INTERIOR', item: 'Instrumentation switches' },
  { category: 'INTERIOR', item: 'Seatbelts' },
  { category: 'INTERIOR', item: 'Seat covers' },
  { category: 'INTERIOR', item: 'Reverse/Fan' },
  { category: 'INTERIOR', item: 'Water level - wipers' },
  { category: 'INTERIOR', item: 'Water level - vehicle' },
  { category: 'INTERIOR', item: 'Battery' },
];

// Utility functions for localStorage operations
const storage = {
  get: (): VehicleInspectionSheet[] => {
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
        throw new VehicleInspectionError('localStorage is not available. Check browser settings.', 'STORAGE_UNAVAILABLE');
      }
      
      console.log('Reading vehicle inspection sheets from localStorage with key:', STORAGE_KEY);
      const data = localStorage.getItem(STORAGE_KEY);
      console.log('Raw vehicle inspection data from localStorage:', data);
      
      if (!data) {
        console.log('No vehicle inspection data found in localStorage, returning empty array');
        return [];
      }
      
      const parsed = JSON.parse(data);
      console.log('Parsed vehicle inspection data:', parsed);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error('Error reading vehicle inspection sheets from localStorage:', error);
      if (error instanceof VehicleInspectionError) throw error;
      throw new VehicleInspectionError('Failed to read data from storage', 'STORAGE_READ_ERROR');
    }
  },

  set: (data: VehicleInspectionSheet[]): void => {
    try {
      if (typeof window === 'undefined') {
        console.log('Window is undefined, cannot save vehicle inspection sheets to localStorage');
        return;
      }
      
      // Check if localStorage is available
      try {
        const test = '__localStorage_test__';
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
      } catch (e) {
        console.error('localStorage is not available:', e);
        throw new VehicleInspectionError('localStorage is not available. Check browser settings.', 'STORAGE_UNAVAILABLE');
      }
      
      console.log('Saving vehicle inspection sheets to localStorage:', data);
      const jsonString = JSON.stringify(data);
      localStorage.setItem(STORAGE_KEY, jsonString);
      console.log('Successfully saved vehicle inspection sheets to localStorage');
      
      // Verify it was saved
      const verify = localStorage.getItem(STORAGE_KEY);
      console.log('Verification - saved vehicle inspection data:', verify);
    } catch (error) {
      console.error('Error writing vehicle inspection sheets to localStorage:', error);
      if (error instanceof VehicleInspectionError) throw error;
      throw new VehicleInspectionError('Failed to write data to storage', 'STORAGE_WRITE_ERROR');
    }
  },

  clear: (): void => {
    try {
      if (typeof window === 'undefined') return;
      
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing vehicle inspection sheets localStorage:', error);
      throw new VehicleInspectionError('Failed to clear storage', 'STORAGE_CLEAR_ERROR');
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
export interface IVehicleInspectionService {
  getAll(): Promise<VehicleInspectionSheet[]>;
  getById(id: string): Promise<VehicleInspectionSheet | null>;
  create(data: CreateVehicleInspectionData): Promise<VehicleInspectionSheet>;
  update(id: string, data: UpdateVehicleInspectionData): Promise<VehicleInspectionSheet>;
  delete(id: string): Promise<void>;
  search(query: string): Promise<VehicleInspectionSheet[]>;
  filterByStatus(status: 'all' | 'Active' | 'Inactive'): Promise<VehicleInspectionSheet[]>;
}

// LocalStorage Implementation
class LocalStorageVehicleInspectionService implements IVehicleInspectionService {
  
  async getAll(): Promise<VehicleInspectionSheet[]> {
    try {
      const data = storage.get();
      return data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } catch (error) {
      throw error;
    }
  }

  async getById(id: string): Promise<VehicleInspectionSheet | null> {
    try {
      const data = storage.get();
      return data.find(item => item.id === id) || null;
    } catch (error) {
      throw error;
    }
  }

  async create(data: CreateVehicleInspectionData): Promise<VehicleInspectionSheet> {
    try {
      console.log('Creating new vehicle inspection sheet with data:', data);
      const currentData = storage.get();
      console.log('Current vehicle inspection data from storage:', currentData);
      
      const newSheet: VehicleInspectionSheet = {
        ...data,
        id: generateId(),
        createdAt: now(),
        updatedAt: now(),
      };

      console.log('New vehicle inspection sheet created:', newSheet);
      const updatedData = [newSheet, ...currentData];
      console.log('Updated vehicle inspection data array:', updatedData);
      
      storage.set(updatedData);
      console.log('Create vehicle inspection sheet operation completed successfully');

      return newSheet;
    } catch (error) {
      console.error('Error in create vehicle inspection sheet function:', error);
      throw error;
    }
  }

  async update(id: string, data: UpdateVehicleInspectionData): Promise<VehicleInspectionSheet> {
    try {
      const currentData = storage.get();
      const index = currentData.findIndex(item => item.id === id);
      
      if (index === -1) {
        throw new VehicleInspectionError('Vehicle inspection sheet not found', 'NOT_FOUND');
      }

      const updatedSheet: VehicleInspectionSheet = {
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
        throw new VehicleInspectionError('Vehicle inspection sheet not found', 'NOT_FOUND');
      }

      storage.set(filteredData);
    } catch (error) {
      throw error;
    }
  }

  async search(query: string): Promise<VehicleInspectionSheet[]> {
    try {
      const data = storage.get();
      const normalizedQuery = query.trim().toLowerCase();
      
      if (!normalizedQuery) return data;

      return data.filter(item => {
        const searchableText = [
          item.formNumber,
          item.year,
          item.byKValentyn,
          item.completedBy,
          item.washCompletedBy,
          ...item.entries.map(entry => entry.item),
        ].filter(Boolean).join(' ').toLowerCase();

        return searchableText.includes(normalizedQuery);
      });
    } catch (error) {
      throw error;
    }
  }

  async filterByStatus(status: 'all' | 'Active' | 'Inactive'): Promise<VehicleInspectionSheet[]> {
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
export const vehicleInspectionService = new LocalStorageVehicleInspectionService();

// Utility functions for common operations
export const vehicleInspectionUtils = {
  // Export data to JSON
  exportData: async (): Promise<string> => {
    try {
      const data = await vehicleInspectionService.getAll();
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
        throw new VehicleInspectionError('Invalid data format', 'INVALID_FORMAT');
      }

      for (const item of data) {
        if (item.id && item.year && item.formNumber && Array.isArray(item.entries)) {
          // Remove id and timestamps as they'll be auto-generated
          const { id, createdAt, updatedAt, ...createData } = item;
          await vehicleInspectionService.create(createData);
        }
      }
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new VehicleInspectionError('Invalid JSON format', 'INVALID_JSON');
      }
      throw error;
    }
  },

  // Clear all data
  clearAllData: async (): Promise<void> => {
    try {
      const allData = await vehicleInspectionService.getAll();
      for (const item of allData) {
        await vehicleInspectionService.delete(item.id);
      }
    } catch (error) {
      throw error;
    }
  },

  // Initialize default entries
  initializeDefaultEntries: (): VehicleInspectionEntry[] => {
    return DEFAULT_INSPECTION_ITEMS.map(item => ({
      ...item,
      jan: '',
      feb: '',
      march: '',
      april: '',
      may: '',
      june: '',
      july: '',
      aug: '',
      sept: '',
      oct: '',
      nov: '',
      dec: '',
    }));
  },

  // Calculate completion percentage for a month
  calculateMonthCompletion: (entries: VehicleInspectionEntry[], month: keyof Pick<VehicleInspectionEntry, 'jan' | 'feb' | 'march' | 'april' | 'may' | 'june' | 'july' | 'aug' | 'sept' | 'oct' | 'nov' | 'dec'>): number => {
    const totalItems = entries.length;
    if (totalItems === 0) return 0;
    
    const completedItems = entries.filter(entry => entry[month] && entry[month].trim()).length;
    return Math.round((completedItems / totalItems) * 100);
  },
};