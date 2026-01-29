// Daily Container Cleaning & Check Register Data Service
// Similar structure to other form services

export type ContainerCleaningEntry = {
  date: string;
  amLabelsContainersBags: boolean;
  amTableSurfaces: boolean;
  amCleanCSmok: boolean;
  amCleanContainers: boolean;
  amBladeReceivedUndamaged: boolean;
  pmBoardsBackFront: boolean;
  pmGunHandle: boolean;
  pmJigsCleaned: boolean;
  pmBladeReturnedUndamaged: boolean;
  signature: string;
};

export type ContainerCleaningSheet = {
  id: string;
  formNumber: string; // F-05-01-01
  revision: string; // REV. 05
  date: string; // DATE 02/12/24
  byGHector: string; // By: G Hector
  checkedBy: string;
  checkedDate: string;
  email?: string; // Email field for PDF reports
  entries: ContainerCleaningEntry[];
  status: 'Active' | 'Inactive';
  createdAt: string;
  updatedAt: string;
};

export type CreateContainerCleaningData = Omit<ContainerCleaningSheet, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateContainerCleaningData = Partial<CreateContainerCleaningData>;

// Error handling utility
export class ContainerCleaningError extends Error {
  constructor(message: string, public code: string) {
    super(message);
    this.name = 'ContainerCleaningError';
  }
}

// Storage key for localStorage
const STORAGE_KEY = 'container_cleaning_sheets';

// Utility functions for localStorage operations
const storage = {
  get: (): ContainerCleaningSheet[] => {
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
        throw new ContainerCleaningError('localStorage is not available. Check browser settings.', 'STORAGE_UNAVAILABLE');
      }
      
      console.log('Reading container cleaning sheets from localStorage with key:', STORAGE_KEY);
      const data = localStorage.getItem(STORAGE_KEY);
      console.log('Raw container cleaning data from localStorage:', data);
      
      if (!data) {
        console.log('No container cleaning data found in localStorage, returning empty array');
        return [];
      }
      
      const parsed = JSON.parse(data);
      console.log('Parsed container cleaning data:', parsed);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error('Error reading container cleaning sheets from localStorage:', error);
      if (error instanceof ContainerCleaningError) throw error;
      throw new ContainerCleaningError('Failed to read data from storage', 'STORAGE_READ_ERROR');
    }
  },

  set: (data: ContainerCleaningSheet[]): void => {
    try {
      if (typeof window === 'undefined') {
        console.log('Window is undefined, cannot save container cleaning sheets to localStorage');
        return;
      }
      
      // Check if localStorage is available
      try {
        const test = '__localStorage_test__';
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
      } catch (e) {
        console.error('localStorage is not available:', e);
        throw new ContainerCleaningError('localStorage is not available. Check browser settings.', 'STORAGE_UNAVAILABLE');
      }
      
      console.log('Saving container cleaning sheets to localStorage:', data);
      const jsonString = JSON.stringify(data);
      localStorage.setItem(STORAGE_KEY, jsonString);
      console.log('Successfully saved container cleaning sheets to localStorage');
      
      // Verify it was saved
      const verify = localStorage.getItem(STORAGE_KEY);
      console.log('Verification - saved container cleaning data:', verify);
    } catch (error) {
      console.error('Error writing container cleaning sheets to localStorage:', error);
      if (error instanceof ContainerCleaningError) throw error;
      throw new ContainerCleaningError('Failed to write data to storage', 'STORAGE_WRITE_ERROR');
    }
  },

  clear: (): void => {
    try {
      if (typeof window === 'undefined') return;
      
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing container cleaning sheets localStorage:', error);
      throw new ContainerCleaningError('Failed to clear storage', 'STORAGE_CLEAR_ERROR');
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
export interface IContainerCleaningService {
  getAll(): Promise<ContainerCleaningSheet[]>;
  getById(id: string): Promise<ContainerCleaningSheet | null>;
  create(data: CreateContainerCleaningData): Promise<ContainerCleaningSheet>;
  update(id: string, data: UpdateContainerCleaningData): Promise<ContainerCleaningSheet>;
  delete(id: string): Promise<void>;
  search(query: string): Promise<ContainerCleaningSheet[]>;
  filterByStatus(status: 'all' | 'Active' | 'Inactive'): Promise<ContainerCleaningSheet[]>;
}

// LocalStorage Implementation
class LocalStorageContainerCleaningService implements IContainerCleaningService {
  
  async getAll(): Promise<ContainerCleaningSheet[]> {
    try {
      const data = storage.get();
      return data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } catch (error) {
      throw error;
    }
  }

  async getById(id: string): Promise<ContainerCleaningSheet | null> {
    try {
      const data = storage.get();
      return data.find(item => item.id === id) || null;
    } catch (error) {
      throw error;
    }
  }

  async create(data: CreateContainerCleaningData): Promise<ContainerCleaningSheet> {
    try {
      console.log('Creating new container cleaning sheet with data:', data);
      const currentData = storage.get();
      console.log('Current container cleaning data from storage:', currentData);
      
      const newSheet: ContainerCleaningSheet = {
        ...data,
        id: generateId(),
        createdAt: now(),
        updatedAt: now(),
      };

      console.log('New container cleaning sheet created:', newSheet);
      const updatedData = [newSheet, ...currentData];
      console.log('Updated container cleaning data array:', updatedData);
      
      storage.set(updatedData);
      console.log('Create container cleaning sheet operation completed successfully');

      return newSheet;
    } catch (error) {
      console.error('Error in create container cleaning sheet function:', error);
      throw error;
    }
  }

  async update(id: string, data: UpdateContainerCleaningData): Promise<ContainerCleaningSheet> {
    try {
      const currentData = storage.get();
      const index = currentData.findIndex(item => item.id === id);
      
      if (index === -1) {
        throw new ContainerCleaningError('Container cleaning sheet not found', 'NOT_FOUND');
      }

      const updatedSheet: ContainerCleaningSheet = {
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
        throw new ContainerCleaningError('Container cleaning sheet not found', 'NOT_FOUND');
      }

      storage.set(filteredData);
    } catch (error) {
      throw error;
    }
  }

  async search(query: string): Promise<ContainerCleaningSheet[]> {
    try {
      const data = storage.get();
      const normalizedQuery = query.trim().toLowerCase();
      
      if (!normalizedQuery) return data;

      return data.filter(item => {
        const searchableText = [
          item.formNumber,
          item.date,
          item.byGHector,
          item.checkedBy,
          ...item.entries.map(entry => entry.signature),
        ].filter(Boolean).join(' ').toLowerCase();

        return searchableText.includes(normalizedQuery);
      });
    } catch (error) {
      throw error;
    }
  }

  async filterByStatus(status: 'all' | 'Active' | 'Inactive'): Promise<ContainerCleaningSheet[]> {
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
export const containerCleaningService = new LocalStorageContainerCleaningService();

// Utility functions for common operations
export const containerCleaningUtils = {
  // Export data to JSON
  exportData: async (): Promise<string> => {
    try {
      const data = await containerCleaningService.getAll();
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
        throw new ContainerCleaningError('Invalid data format', 'INVALID_FORMAT');
      }

      for (const item of data) {
        if (item.id && item.date && item.formNumber && Array.isArray(item.entries)) {
          // Remove id and timestamps as they'll be auto-generated
          const { id, createdAt, updatedAt, ...createData } = item;
          await containerCleaningService.create(createData);
        }
      }
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new ContainerCleaningError('Invalid JSON format', 'INVALID_JSON');
      }
      throw error;
    }
  },

  // Clear all data
  clearAllData: async (): Promise<void> => {
    try {
      const allData = await containerCleaningService.getAll();
      for (const item of allData) {
        await containerCleaningService.delete(item.id);
      }
    } catch (error) {
      throw error;
    }
  },

  // Calculate completion percentage for an entry
  calculateCompletionPercentage: (entry: ContainerCleaningEntry): number => {
    const tasks = [
      entry.amLabelsContainersBags,
      entry.amTableSurfaces,
      entry.amCleanCSmok,
      entry.amCleanContainers,
      entry.amBladeReceivedUndamaged,
      entry.pmBoardsBackFront,
      entry.pmGunHandle,
      entry.pmJigsCleaned,
      entry.pmBladeReturnedUndamaged,
    ];
    
    const completedTasks = tasks.filter(Boolean).length;
    return Math.round((completedTasks / tasks.length) * 100);
  },
};