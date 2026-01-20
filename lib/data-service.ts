// Data Service Abstraction Layer
// Currently uses localStorage, but can easily be switched to API calls

export type TimeSlot = {
  time: string;
  hour?: string; // User-selected hour for the time slot
  item: string;
  opAuto: string;
  cycle: string; // New field: Cycle count
  counter: string;
  goodQty: string;
  rejectsQty: string;
  comments: string;
  qcCheck: string;
};

export type FormSubmission = {
  id: string;
  date: string;
  machineNumber: string;
  workItem: string; // New field: Selected work item (e.g., "Klipdrift Premium (WI-03-01-47)")
  startupCleared: string;
  mqrSignOff: string;
  employeeNumber: string; // New field: Employee number
  signature: string; // New field: Signature (base64 or URL)
  pictureUrl?: string; // New field: Uploaded picture URL
  timeSlots: TimeSlot[];
  status: 'Active' | 'Inactive';
  createdAt: string;
  updatedAt: string;
  hasHighRejects?: boolean; // Flag for rows with >2% rejects
};

export type CreateFormSubmissionData = Omit<FormSubmission, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateFormSubmissionData = Partial<CreateFormSubmissionData>;

// Storage key for localStorage
const STORAGE_KEY = 'form_submissions';

// Error handling utility
export class DataError extends Error {
  constructor(message: string, public code: string) {
    super(message);
    this.name = 'DataError';
  }
}

// Utility functions for localStorage operations
const storage = {
  get: (): FormSubmission[] => {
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
        throw new DataError('localStorage is not available. Check browser settings.', 'STORAGE_UNAVAILABLE');
      }
      
      console.log('Reading from localStorage with key:', STORAGE_KEY);
      const data = localStorage.getItem(STORAGE_KEY);
      console.log('Raw data from localStorage:', data);
      
      if (!data) {
        console.log('No data found in localStorage, returning empty array');
        return [];
      }
      
      const parsed = JSON.parse(data);
      console.log('Parsed data:', parsed);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      if (error instanceof DataError) throw error;
      throw new DataError('Failed to read data from storage', 'STORAGE_READ_ERROR');
    }
  },

  set: (data: FormSubmission[]): void => {
    try {
      if (typeof window === 'undefined') {
        console.log('Window is undefined, cannot save to localStorage');
        return;
      }
      
      // Check if localStorage is available
      try {
        const test = '__localStorage_test__';
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
      } catch (e) {
        console.error('localStorage is not available:', e);
        throw new DataError('localStorage is not available. Check browser settings.', 'STORAGE_UNAVAILABLE');
      }
      
      console.log('Saving to localStorage:', data);
      const jsonString = JSON.stringify(data);
      localStorage.setItem(STORAGE_KEY, jsonString);
      console.log('Successfully saved to localStorage');
      
      // Verify it was saved
      const verify = localStorage.getItem(STORAGE_KEY);
      console.log('Verification - saved data:', verify);
    } catch (error) {
      console.error('Error writing to localStorage:', error);
      if (error instanceof DataError) throw error;
      throw new DataError('Failed to write data to storage', 'STORAGE_WRITE_ERROR');
    }
  },

  clear: (): void => {
    try {
      if (typeof window === 'undefined') return;
      
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing localStorage:', error);
      throw new DataError('Failed to clear storage', 'STORAGE_CLEAR_ERROR');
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
export interface IFormSubmissionService {
  getAll(): Promise<FormSubmission[]>;
  getById(id: string): Promise<FormSubmission | null>;
  create(data: CreateFormSubmissionData): Promise<FormSubmission>;
  update(id: string, data: UpdateFormSubmissionData): Promise<FormSubmission>;
  delete(id: string): Promise<void>;
  search(query: string): Promise<FormSubmission[]>;
  filterByStatus(status: 'all' | 'Active' | 'Inactive'): Promise<FormSubmission[]>;
}

// LocalStorage Implementation
class LocalStorageFormSubmissionService implements IFormSubmissionService {
  
  async getAll(): Promise<FormSubmission[]> {
    try {
      const data = storage.get();
      return data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } catch (error) {
      throw error;
    }
  }

  async getById(id: string): Promise<FormSubmission | null> {
    try {
      const data = storage.get();
      return data.find(item => item.id === id) || null;
    } catch (error) {
      throw error;
    }
  }

  async create(data: CreateFormSubmissionData): Promise<FormSubmission> {
    try {
      console.log('Creating new submission with data:', data);
      const currentData = storage.get();
      console.log('Current data from storage:', currentData);
      
      const newSubmission: FormSubmission = {
        ...data,
        id: generateId(),
        createdAt: now(),
        updatedAt: now(),
      };

      console.log('New submission created:', newSubmission);
      const updatedData = [newSubmission, ...currentData];
      console.log('Updated data array:', updatedData);
      
      storage.set(updatedData);
      console.log('Create operation completed successfully');

      return newSubmission;
    } catch (error) {
      console.error('Error in create function:', error);
      throw error;
    }
  }

  async update(id: string, data: UpdateFormSubmissionData): Promise<FormSubmission> {
    try {
      const currentData = storage.get();
      const index = currentData.findIndex(item => item.id === id);
      
      if (index === -1) {
        throw new DataError('Submission not found', 'NOT_FOUND');
      }

      const updatedSubmission: FormSubmission = {
        ...currentData[index],
        ...data,
        id, // Ensure ID doesn't change
        updatedAt: now(),
      };

      currentData[index] = updatedSubmission;
      storage.set(currentData);

      return updatedSubmission;
    } catch (error) {
      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    try {
      const currentData = storage.get();
      const filteredData = currentData.filter(item => item.id !== id);
      
      if (filteredData.length === currentData.length) {
        throw new DataError('Submission not found', 'NOT_FOUND');
      }

      storage.set(filteredData);
    } catch (error) {
      throw error;
    }
  }

  async search(query: string): Promise<FormSubmission[]> {
    try {
      const data = storage.get();
      const normalizedQuery = query.trim().toLowerCase();
      
      if (!normalizedQuery) return data;

      return data.filter(item => {
        const searchableText = [
          item.machineNumber,
          item.date,
          item.startupCleared,
          item.mqrSignOff,
          ...item.timeSlots.map(slot => slot.item),
        ].filter(Boolean).join(' ').toLowerCase();

        return searchableText.includes(normalizedQuery);
      });
    } catch (error) {
      throw error;
    }
  }

  async filterByStatus(status: 'all' | 'Active' | 'Inactive'): Promise<FormSubmission[]> {
    try {
      const data = storage.get();
      
      if (status === 'all') return data;
      
      return data.filter(item => item.status === status);
    } catch (error) {
      throw error;
    }
  }
}

// API Implementation (Commented out for future use)
/*
class ApiFormSubmissionService implements IFormSubmissionService {
  private baseUrl: string;

  constructor(baseUrl: string = '/api/form-submissions') {
    this.baseUrl = baseUrl;
  }

  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new DataError(error.message || 'Request failed', 'API_ERROR');
    }

    return response.json();
  }

  async getAll(): Promise<FormSubmission[]> {
    return this.request<FormSubmission[]>('');
  }

  async getById(id: string): Promise<FormSubmission | null> {
    try {
      return this.request<FormSubmission>(`/${id}`);
    } catch (error) {
      if (error instanceof DataError && error.code === 'NOT_FOUND') {
        return null;
      }
      throw error;
    }
  }

  async create(data: CreateFormSubmissionData): Promise<FormSubmission> {
    return this.request<FormSubmission>('', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async update(id: string, data: UpdateFormSubmissionData): Promise<FormSubmission> {
    return this.request<FormSubmission>(`/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async delete(id: string): Promise<void> {
    await this.request(`/${id}`, { method: 'DELETE' });
  }

  async search(query: string): Promise<FormSubmission[]> {
    return this.request<FormSubmission[]>(`/search?q=${encodeURIComponent(query)}`);
  }

  async filterByStatus(status: 'all' | 'Active' | 'Inactive'): Promise<FormSubmission[]> {
    if (status === 'all') return this.getAll();
    return this.request<FormSubmission[]>(`/filter?status=${status}`);
  }
}
*/

// Factory function to get the appropriate service
export function createFormSubmissionService(): IFormSubmissionService {
  // Switch between localStorage and Firestore here
  // For localStorage: return new LocalStorageFormSubmissionService();
  // For Firestore: return new FirestoreFormSubmissionService();
  
  // Import Firestore service
  const { firestoreFormSubmissionService } = require('./firestore-service');
  return firestoreFormSubmissionService;
}

// Export singleton instance
export const formSubmissionService = createFormSubmissionService();

// Utility functions for common operations
export const formSubmissionUtils = {
  // Initialize with sample data if Firestore collection is empty
  initializeSampleData: async (currentUserName?: string): Promise<void> => {
    try {
      const existing = await formSubmissionService.getAll();
      if (existing.length > 0) return; // Already has data

      const userName = currentUserName || 'K. Valentyn';
      const sampleData: CreateFormSubmissionData = {
        date: new Date().toISOString().split('T')[0],
        machineNumber: 'M-001',
        workItem: 'Klipdrift Premium (WI-03-01-47)',
        startupCleared: 'John Doe',
        mqrSignOff: userName, // Use current user or default
        employeeNumber: 'EMP-001',
        signature: 'Sample Signature',
        pictureUrl: '',
        timeSlots: Array.from({ length: 24 }, (_, i) => {
          const hour = i.toString().padStart(2, '0');
          const time = `${hour}:00`;
          
          // Add sample data for a few hours, leave others empty
          if (i >= 8 && i <= 16 && i % 2 === 0) {
            return {
              time,
              item: `Sample Item ${Math.floor(i/2)}`,
              opAuto: i % 4 === 0 ? 'AUTO' : 'OP',
              cycle: (50 + i * 5).toString(),
              counter: (100 + i * 10).toString(),
              goodQty: (95 + i * 5).toString(),
              rejectsQty: Math.floor(Math.random() * 5).toString(),
              comments: i === 16 ? 'End of shift' : 'Running smoothly',
              qcCheck: 'Passed'
            };
          }
          
          // Return empty slot for other hours
          return {
            time,
            item: '',
            opAuto: '',
            cycle: '',
            counter: '',
            goodQty: '',
            rejectsQty: '',
            comments: '',
            qcCheck: ''
          };
        }),
        status: 'Active',
      };

      await formSubmissionService.create(sampleData);
    } catch (error) {
      console.error('Failed to initialize sample data:', error);
    }
  },

  // Export data to JSON (works with both localStorage and Firestore)
  exportData: async (): Promise<string> => {
    try {
      const data = await formSubmissionService.getAll();
      return JSON.stringify(data, null, 2);
    } catch (error) {
      throw error;
    }
  },

  // Import data from JSON (Note: This will work differently with Firestore)
  importData: async (jsonData: string): Promise<void> => {
    try {
      const data = JSON.parse(jsonData);
      if (!Array.isArray(data)) {
        throw new DataError('Invalid data format', 'INVALID_FORMAT');
      }

      // For Firestore, we need to create each document individually
      for (const item of data) {
        if (item.id && item.date && item.machineNumber && Array.isArray(item.timeSlots)) {
          // Remove id and timestamps as they'll be auto-generated
          const { id, createdAt, updatedAt, ...createData } = item;
          await formSubmissionService.create(createData);
        }
      }
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new DataError('Invalid JSON format', 'INVALID_JSON');
      }
      throw error;
    }
  },

  // Clear all data (Note: This is more complex with Firestore)
  clearAllData: async (): Promise<void> => {
    try {
      // For Firestore, we need to delete each document individually
      const allData = await formSubmissionService.getAll();
      for (const item of allData) {
        await formSubmissionService.delete(item.id);
      }
    } catch (error) {
      throw error;
    }
  },
};
