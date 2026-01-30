'use client';

import { useMemo, useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Search, Filter, Plus, Trash2, Pencil, Eye, X, FileText, ChevronUp, ChevronDown } from 'lucide-react';
import { usePersistedEmail } from '@/lib/email-persistence';
import { ClientPDFService } from '@/lib/client-pdf-service';
import type { 
  FormSubmission, 
  CreateFormSubmissionData, 
  UpdateFormSubmissionData,
  TimeSlot,
} from '../../../lib/data-service';
import { 
  formSubmissionService, 
  formSubmissionUtils,
  DataError
} from '../../../lib/data-service';
import { Input } from '@/components/ui/input';
import { getUserRole, canManageUsers } from '@/lib/auth-utils';
import StorageService from '@/lib/storage-service';

const TIME_SLOTS = Array.from({ length: 24 }, (_, i) => {
  const hour = i.toString().padStart(2, '0');
  return `${hour}:00`;
});

// Available work items
const WORK_ITEMS = [
  'Klipdrift Premium (WI-03-01-47)',
  'Klipdrift Export (WI-03-01-48)',
  'Klipdrift Gold (WI-03-01-49)',
  'Other',
];

// Utility functions for date/time validation
const getCurrentDate = () => {
  return new Date().toISOString().split('T')[0];
};

const getCurrentTime = () => {
  const now = new Date();
  return now.toTimeString().slice(0, 5); // HH:MM format
};

const getCurrentDateTime = () => {
  const now = new Date();
  return now.toISOString().slice(0, 16); // YYYY-MM-DDTHH:MM format
};

// Calculate reject percentage
const calculateRejectPercentage = (goodQty: string, rejectsQty: string): number => {
  const good = parseFloat(goodQty?.trim() || '0') || 0;
  const rejects = parseFloat(rejectsQty?.trim() || '0') || 0;
  const total = good + rejects;
  
  if (total === 0) return 0;
  return (rejects / total) * 100;
};

const EMPTY_TIME_SLOT: TimeSlot = {
  time: '',
  item: '',
  opAuto: '',
  cycle: '',
  counter: '',
  goodQty: '',
  rejectsQty: '',
  comments: '',
  qcCheck: '',
};

const EMPTY_FORM: CreateFormSubmissionData = {
  date: '',
  machineNumber: '',
  workItem: '',
  startupCleared: '',
  mqrSignOff: '',
  employeeNumber: '',
  signature: '',
  pictureUrl: '',
  timeSlots: [], // Start with empty time slots
  status: 'Active',
};

type ModalMode = 'create' | 'edit' | 'view';

function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-3">
      <h3 className="text-base font-semibold text-gray-900">{title}</h3>
      {subtitle ? <p className="text-sm text-gray-500">{subtitle}</p> : null}
    </div>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return <label className="block text-sm font-medium text-gray-700 mb-1">{children}</label>;
}

function TextArea({
  value,
  onChange,
  placeholder,
  disabled,
  required,
  error,
  className,
  rows = 2,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  className?: string;
  rows?: number;
}) {
  return (
    <div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        rows={rows}
        className={`w-full px-2 py-1 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none text-xs ${
          error ? 'border-red-300' : 'border-gray-200'
        } ${disabled ? 'bg-gray-50 text-gray-500' : 'bg-white'} ${className || ''}`}
      />
      {error ? <p className="text-xs text-red-600 mt-1">{error}</p> : null}
    </div>
  );
}

function TextInput({
  value,
  onChange,
  placeholder,
  type = 'text',
  disabled,
  required,
  error,
  className,
  max,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: React.HTMLInputTypeAttribute;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  className?: string;
  max?: string;
}) {
  return (
    <div>
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        type={type}
        disabled={disabled}
        required={required}
        max={max}
        className={`w-full px-2 py-1 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs ${
          error ? 'border-red-300' : 'border-gray-200'
        } ${disabled ? 'bg-gray-50 text-gray-500' : 'bg-white'} ${className || ''}`}
      />
      {error ? <p className="text-xs text-red-600 mt-1">{error}</p> : null}
    </div>
  );
}

function ModalShell({
  open,
  title,
  subtitle,
  children,
  onClose,
  footer,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  onClose: () => void;
  footer?: React.ReactNode;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="absolute inset-0 flex items-center justify-center p-2 sm:p-4">
        <div className="w-full max-w-7xl bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden max-h-[95vh] flex flex-col">
          <div className="flex items-start justify-between px-4 sm:px-6 py-4 border-b border-gray-100 flex-shrink-0">
            <div className="min-w-0 flex-1 pr-4">
              <h2 className="text-lg font-semibold text-gray-900 truncate">{title}</h2>
              {subtitle ? <p className="text-sm text-gray-500 mt-1">{subtitle}</p> : null}
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-gray-50 text-gray-600 flex-shrink-0"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="px-4 sm:px-6 py-5 overflow-y-auto flex-1">{children}</div>

          {footer ? <div className="px-4 sm:px-6 py-4 border-t border-gray-100 flex-shrink-0">{footer}</div> : null}
        </div>
      </div>
    </div>
  );
}

export default function FormSubmission() {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Active' | 'Inactive'>('all');

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<ModalMode>('create');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Form state
  const [form, setForm] = useState<CreateFormSubmissionData>({ ...EMPTY_FORM });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Image upload state (disabled - no functionality)
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Data state
  const [submissions, setSubmissions] = useState<FormSubmission[]>([]);
  
  // Email state for PDF reports (persisted)
  const { emailForPdf, handleEmailChange, clearEmail } = usePersistedEmail();

  // Get session for current user
  const { data: session } = useSession();

  // Get current user role for permission checks
  const currentUserRole = getUserRole(session);
  const canDelete = canManageUsers(currentUserRole); // Only admin and manager can delete

  const selectedSubmission = useMemo(
    () => submissions.find((s) => s.id === selectedId) ?? null,
    [submissions, selectedId]
  );

  // Load data on component mount
  useEffect(() => {
    // Test localStorage directly
    try {
      console.log('Testing localStorage directly...');
      localStorage.setItem('direct_test', 'hello');
      const testResult = localStorage.getItem('direct_test');
      console.log('Direct localStorage test result:', testResult);
      localStorage.removeItem('direct_test');
    } catch (error) {
      console.error('Direct localStorage test failed:', error);
    }

    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await formSubmissionService.getAll();
      
      // Migrate existing submissions to ensure they have timestamps and 24 time slots
      const migratedData = data.map(submission => {
        const now = new Date().toISOString();
        return {
          ...submission,
          // Add timestamps if missing
          createdAt: submission.createdAt || now,
          updatedAt: submission.updatedAt || now,
          timeSlots: migrateTimeSlots(submission.timeSlots || [])
        };
      });
      
      setSubmissions(migratedData);
      
      // Sample data initialization removed - start with empty data
    } catch (err: any) {
      console.error('Error loading data:', err);
      if (err?.code === 'STORAGE_UNAVAILABLE') {
        setError('localStorage is not available. Please check your browser settings and ensure you\'re not in private/incognito mode.');
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to load data');
      }
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(() => {
    // Apply status filter first
    let filtered = submissions;
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter((s) => s.status === statusFilter);
    }

    // Then apply search filter
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      filtered = filtered.filter((s) => {
        const haystack = [
          s.machineNumber,
          s.date,
          s.startupCleared,
          s.mqrSignOff,
          ...s.timeSlots.map(slot => slot.item),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        return haystack.includes(q);
      });
    }

    return filtered.sort((a, b) => (a.date > b.date ? -1 : 1));
  }, [submissions, query, statusFilter]);

  function openCreate() {
    setModalMode('create');
    setSelectedId(null);
    
    // Create new form with current user and today's date
    const newForm = { 
      ...EMPTY_FORM, 
      date: new Date().toISOString().split('T')[0],
      // Set the current user's name in the "By" field (which maps to mqrSignOff)
      mqrSignOff: session?.user?.name || 'K. Valentyn'
    };
    
    setForm(newForm);
    setImagePreview(null);
    setErrors({});
    setModalOpen(true);
  }

  // Helper function to migrate old time slot format to new 24-hour format
  const migrateTimeSlots = (timeSlots: any[]): TimeSlot[] => {
    // Create all 24 time slots
    const allTimeSlots = TIME_SLOTS.map(time => {
      // Try to find existing slot with matching time
      let existingSlot = timeSlots.find((slot: any) => {
        // Handle both old format (08h00) and new format (08:00)
        const normalizedSlotTime = slot.time?.replace('h', ':');
        return normalizedSlotTime === time;
      });

      if (existingSlot) {
        // Remove the old 'hour' field and ensure all required fields exist
        const { hour, ...cleanSlot } = existingSlot;
        return {
          time,
          item: cleanSlot.item || '',
          opAuto: cleanSlot.opAuto || '',
          cycle: cleanSlot.cycle || '',
          counter: cleanSlot.counter || '',
          goodQty: cleanSlot.goodQty || '',
          rejectsQty: cleanSlot.rejectsQty || '',
          comments: cleanSlot.comments || '',
          qcCheck: cleanSlot.qcCheck || '',
        };
      }

      // Return empty slot for missing hours
      return { ...EMPTY_TIME_SLOT, time };
    });

    return allTimeSlots;
  };

  // Helper function to ensure form has all 24 time slots (for view mode)
  const ensureAllTimeSlots = (formData: any) => {
    const migratedTimeSlots = migrateTimeSlots(formData.timeSlots || []);
    
    return {
      ...formData,
      timeSlots: migratedTimeSlots
    };
  };

  // Helper function to filter out empty time slots (for edit mode)
  const filterOnlyDataTimeSlots = (formData: any) => {
    const timeSlots = formData.timeSlots || [];
    const filteredTimeSlots = timeSlots.filter((slot: TimeSlot) => hasTimeSlotData(slot));
    
    return {
      ...formData,
      timeSlots: filteredTimeSlots
    };
  };

  function openView(id: string) {
    const s = submissions.find((x) => x.id === id);
    if (!s) return;
    setModalMode('view');
    setSelectedId(id);
    setForm(ensureAllTimeSlots({ ...s }));
    setImagePreview(s.pictureUrl || null);
    setErrors({});
    setModalOpen(true);
  }

  function openEdit(id: string) {
    const s = submissions.find((x) => x.id === id);
    if (!s) return;
    setModalMode('edit');
    setSelectedId(id);
    setForm(filterOnlyDataTimeSlots({ ...s }));
    setImagePreview(s.pictureUrl || null);
    setErrors({});
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setImagePreview(null);
  }

  function validate(current: CreateFormSubmissionData) {
    const e: Record<string, string> = {};
    const today = getCurrentDate();

    if (!current.date.trim()) {
      e.date = 'Date is required.';
    } else if (current.date > today) {
      e.date = 'Date cannot be in the future. Please select today or a previous date.';
    }

    if (!current.machineNumber.trim()) e.machineNumber = 'Machine number is required.';
    if (!current.workItem.trim()) e.workItem = 'Work item is required.';
    if (!current.startupCleared.trim()) e.startupCleared = 'Start-up cleared is required.';
    if (!current.mqrSignOff.trim()) e.mqrSignOff = 'MQR sign-off is required.';
    if (!current.employeeNumber.trim()) e.employeeNumber = 'Employee number is required.';
    if (!current.signature.trim()) e.signature = 'Signature is required.';

    // Note: Future time validation removed since inputs are disabled for future times

    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function onSave() {
    console.log('onSave called with form data:', form);
    const ok = validate(form);
    console.log('Validation result:', ok);
    if (!ok) {
      console.log('Validation failed, errors:', errors);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      console.log('Starting save operation...');

      let savedRecord: FormSubmission;

      if (modalMode === 'create') {
        console.log('Creating new production sheet...');
        savedRecord = await formSubmissionService.create(form);
        console.log('Production sheet created successfully:', savedRecord);
        setSubmissions((prev) => [savedRecord, ...prev]);
      } else if (modalMode === 'edit' && selectedId) {
        console.log('Updating existing production sheet:', selectedId);
        savedRecord = await formSubmissionService.update(selectedId, form);
        console.log('Production sheet updated successfully:', savedRecord);
        setSubmissions((prev) =>
          prev.map((s) => (s.id === selectedId ? savedRecord : s))
        );
      } else {
        return;
      }

      // Generate and send PDF if email is provided
      if (emailForPdf && emailForPdf.trim()) {
        try {
          console.log('Sending PDF email via API:', emailForPdf);
          const response = await fetch('/api/send-pdf-email', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              email: emailForPdf.trim(),
              formType: 'machine-production',
              formData: savedRecord,
              formTitle: 'Machine Production Sheet'
            }),
          });

          if (response.ok) {
            console.log('PDF email sent successfully');
          } else {
            console.error('Failed to send PDF email');
          }
        } catch (emailError) {
          console.error('Error sending PDF email:', emailError);
          // Don't fail the save operation if email fails
        }
      }

      setModalOpen(false);
    } catch (err: any) {
      console.error('Error in onSave:', err);
      if (err?.code === 'STORAGE_UNAVAILABLE') {
        setError('localStorage is not available. Please check your browser settings and ensure you\'re not in private/incognito mode.');
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to save production sheet');
      }
    } finally {
      setLoading(false);
    }
  }

  async function onDelete(id: string) {
    const s = submissions.find((x) => x.id === id);
    if (!s) return;

    const yes = window.confirm(`Delete machine production sheet for machine "${s.machineNumber}"? This cannot be undone.`);
    if (!yes) return;

    try {
      setLoading(true);
      setError(null);
      await formSubmissionService.delete(id);
      setSubmissions((prev) => prev.filter((x) => x.id !== id));
      
      if (selectedId === id) {
        setSelectedId(null);
        setModalOpen(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete production sheet');
      console.error('Error deleting production sheet:', err);
    } finally {
      setLoading(false);
    }
  }

  function downloadPDF(record: FormSubmission) {
    try {
      ClientPDFService.generateFormPDF(record, 'Machine Production Sheet', 'machine-production');
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    }
  }

  const isReadOnly = modalMode === 'view';

  // Helper function to check if a time slot has any data (based on Item field)
  const hasTimeSlotData = (slot: TimeSlot): boolean => {
    return !!(slot.item && slot.item.trim());
  };

  // Helper function to check if a time slot is in the future
  const isTimeSlotInFuture = (timeSlot: string, date: string): boolean => {
    // Only check for future time if:
    // 1. We're in create or edit mode (not view mode)
    // 2. The date is today
    if (modalMode === 'view') return false;
    if (date !== getCurrentDate()) return false;
    if (!timeSlot) return false;
    
    const currentTime = getCurrentTime();
    
    return timeSlot > currentTime;
  };

  // Handle image upload
  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setLoading(true);
      
      // Create a temporary ID for new production sheets
      const tempId = selectedId || `temp_${Date.now()}`;
      
      // Upload as base64
      const base64URL = await StorageService.uploadFormPicture(file, tempId);
      
      // Update form with the new image URL
      setForm(prev => ({ ...prev, pictureUrl: base64URL }));
      
      // Set preview
      setImagePreview(base64URL);
      
    } catch (error: any) {
      console.error('Error uploading image:', error);
      alert(error.message || 'Failed to upload image. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Handle image removal
  const handleImageRemove = async () => {
    if (!form.pictureUrl) return;

    try {
      setLoading(true);
      
      // Delete from Firebase Storage
      await StorageService.deleteFormPicture(form.pictureUrl);
      
      // Update form
      setForm(prev => ({ ...prev, pictureUrl: '' }));
      setImagePreview(null);
      
    } catch (error) {
      console.error('Error removing image:', error);
      alert('Failed to remove image. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  function updateTimeSlot(index: number, field: keyof TimeSlot, value: string) {
    const updatedTimeSlots = [...form.timeSlots];
    updatedTimeSlots[index] = { ...updatedTimeSlots[index], [field]: value };
    
    setForm((prev) => ({ ...prev, timeSlots: updatedTimeSlots }));
  }

  // Add new time slot row
  function addTimeSlot() {
    const newTimeSlot: TimeSlot = { ...EMPTY_TIME_SLOT };
    setForm((prev) => ({ 
      ...prev, 
      timeSlots: [...prev.timeSlots, newTimeSlot] 
    }));
  }

  // Remove time slot row
  function removeTimeSlot(index: number) {
    setForm((prev) => ({ 
      ...prev, 
      timeSlots: prev.timeSlots.filter((_, i) => i !== index) 
    }));
  }

  // Move time slot up
  function moveTimeSlotUp(index: number) {
    if (index === 0) return;
    const updatedTimeSlots = [...form.timeSlots];
    [updatedTimeSlots[index - 1], updatedTimeSlots[index]] = [updatedTimeSlots[index], updatedTimeSlots[index - 1]];
    setForm((prev) => ({ ...prev, timeSlots: updatedTimeSlots }));
  }

  // Move time slot down
  function moveTimeSlotDown(index: number) {
    if (index === form.timeSlots.length - 1) return;
    const updatedTimeSlots = [...form.timeSlots];
    [updatedTimeSlots[index], updatedTimeSlots[index + 1]] = [updatedTimeSlots[index + 1], updatedTimeSlots[index]];
    setForm((prev) => ({ ...prev, timeSlots: updatedTimeSlots }));
  }

  // Refresh data function
  const refreshData = () => {
    loadData();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Machine Production Sheet</h1>
        <button
          onClick={openCreate}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors w-full sm:w-auto"
        >
          <Plus className="w-5 h-5" />
          <span className="sm:inline">New Sheet</span>
        </button>
      </div>

      {/* Email Input for PDF Reports */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-blue-900 mb-2">
              📧 Email for PDF Reports (Optional)
              {emailForPdf && <span className="text-green-600 ml-2">✓ Saved</span>}
            </label>
            <div className="flex gap-2">
              <TextInput
                value={emailForPdf}
                onChange={handleEmailChange}
                type="email"
                placeholder="Enter email to receive PDF reports when records are saved"
                className="flex-1"
              />
              {emailForPdf && (
                <button
                  onClick={clearEmail}
                  className="px-3 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 text-sm"
                  title="Clear saved email"
                >
                  ✕
                </button>
              )}
            </div>
            {emailForPdf && (
              <p className="text-xs text-green-600 mt-1">
                ✓ Email saved and will be used for all PDF reports
              </p>
            )}
          </div>
          <div className="text-sm text-blue-700">
            <p className="font-medium">How it works:</p>
            <p>Enter an email above, then create/edit records.</p>
            <p>PDF reports will be automatically sent to this email.</p>
            <p className="text-xs mt-1 text-blue-600">Email is saved across sessions.</p>
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 bg-red-100 rounded-full flex items-center justify-center">
                <X className="w-3 h-3 text-red-600" />
              </div>
              <p className="text-sm text-red-700">{error}</p>
            </div>
            <button
              onClick={() => setError(null)}
              className="text-red-500 hover:text-red-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* List wrapper */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        {/* Top controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-6 gap-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <TextInput
                type="text"
                placeholder="Search production sheets..."
                value={query}
                onChange={(v) => setQuery(v)}
                className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-64"
              />
            </div>

            <button className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50">
              <Filter className="w-4 h-4" />
              <span>Filters</span>
            </button>

            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500 whitespace-nowrap">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white flex-1 sm:flex-none"
              >
                <option value="all">All</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="text-center py-12 text-gray-500">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
            <p>Loading production sheets...</p>
          </div>
        ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Date</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Machine</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Start-up Cleared</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">MQR Sign-off</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Status</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Created</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Updated</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => (
                  <tr key={s.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-4 text-sm text-gray-900">
                      {s.date ? new Date(s.date).toLocaleDateString() : '—'}
                    </td>
                    <td className="py-4 px-4 text-sm text-gray-900">{s.machineNumber || '—'}</td>
                    <td className="py-4 px-4 text-sm text-gray-900">{s.startupCleared || '—'}</td>
                    <td className="py-4 px-4 text-sm text-gray-900">{s.mqrSignOff || '—'}</td>
                    <td className="py-4 px-4">
                      <span
                        className={`text-sm px-3 py-1 rounded-full ${
                          s.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {s.status}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-sm text-gray-900">
                      <div className="text-xs">
                        <div>
                          {s.createdAt ? new Date(s.createdAt).toLocaleDateString() : '—'}
                        </div>
                        <div className="text-gray-500">
                          {s.createdAt ? new Date(s.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-sm text-gray-900">
                      <div className="text-xs">
                        <div className="flex items-center gap-1">
                          {s.updatedAt ? new Date(s.updatedAt).toLocaleDateString() : '—'}
                          {/* Show indicator if updated recently (within last hour) */}
                          {s.updatedAt && new Date().getTime() - new Date(s.updatedAt).getTime() < 3600000 && (
                            <span className="w-2 h-2 bg-green-500 rounded-full" title="Recently updated"></span>
                          )}
                        </div>
                        <div className="text-gray-500">
                          {s.updatedAt ? new Date(s.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openView(s.id)}
                          className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                        >
                          View
                        </button>
                        <button
                          onClick={() => openEdit(s.id)}
                          className="text-gray-700 hover:text-gray-900 text-sm font-medium"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => downloadPDF(s)}
                          className="text-green-600 hover:text-green-700 text-sm font-medium"
                          title="Download PDF"
                        >
                          PDF
                        </button>
                        {canDelete && (
                          <button
                            onClick={() => onDelete(s.id)}
                            className="text-red-600 hover:text-red-700 text-sm font-medium"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}

                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-12 text-gray-500">
                      {query || statusFilter !== 'all' ? 'No production sheets found. Try changing your search or filters.' : 'No production sheets yet. Create your first sheet!'}
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="lg:hidden space-y-4">
            {filtered.map((s) => (
              <div key={s.id} className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-900">{s.machineNumber || 'Unknown Machine'}</h3>
                    <p className="text-sm text-gray-600">
                      {s.date ? new Date(s.date).toLocaleDateString() : 'No date'}
                    </p>
                  </div>
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${
                      s.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {s.status}
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-3 text-sm mb-4">
                  <div>
                    <span className="text-gray-500">Start-up:</span>
                    <p className="font-medium">{s.startupCleared || '—'}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">MQR Sign-off:</span>
                    <p className="font-medium">{s.mqrSignOff || '—'}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Created:</span>
                    <p className="text-xs">
                      {s.createdAt ? new Date(s.createdAt).toLocaleDateString() : '—'}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-500">Updated:</span>
                    <p className="text-xs flex items-center gap-1">
                      {s.updatedAt ? new Date(s.updatedAt).toLocaleDateString() : '—'}
                      {s.updatedAt && new Date().getTime() - new Date(s.updatedAt).getTime() < 3600000 && (
                        <span className="w-2 h-2 bg-green-500 rounded-full" title="Recently updated"></span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => openView(s.id)}
                    className="flex-1 px-3 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 text-sm font-medium"
                  >
                    View
                  </button>
                  <button
                    onClick={() => openEdit(s.id)}
                    className="flex-1 px-3 py-2 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 text-sm font-medium"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => downloadPDF(s)}
                    className="flex-1 px-3 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 text-sm font-medium"
                    title="Download PDF"
                  >
                    PDF
                  </button>
                  {canDelete && (
                    <button
                      onClick={() => onDelete(s.id)}
                      className="flex-1 px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 text-sm font-medium"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))}

            {filtered.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                <p>{query || statusFilter !== 'all' ? 'No production sheets found. Try changing your search or filters.' : 'No production sheets yet. Create your first sheet!'}</p>
              </div>
            )}
          </div>
        </>
        )}
      </div>

      {/* Modal: Create/Edit/View */}
      <ModalShell
        open={modalOpen}
        title={
          modalMode === 'create' ? 'New Machine Production Sheet' : modalMode === 'edit' ? 'Edit Machine Production Sheet' : 'Machine Production Sheet Details'
        }
        subtitle={
          modalMode === 'view'
            ? 'View production sheet details (read-only)'
            : 'Fill in the machine production sheet'
        }
        onClose={closeModal}
        footer={
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-gray-500 order-2 sm:order-1">
              {modalMode !== 'create' && selectedSubmission ? (
                <div className="space-y-1">
                  <div>
                    <span className="font-medium">Created:</span> {new Date(selectedSubmission.createdAt).toLocaleDateString()} at {new Date(selectedSubmission.createdAt).toLocaleTimeString()}
                  </div>
                  <div>
                    <span className="font-medium">Updated:</span> {new Date(selectedSubmission.updatedAt).toLocaleDateString()} at {new Date(selectedSubmission.updatedAt).toLocaleTimeString()}
                  </div>
                </div>
              ) : (
                'Fill in the machine production sheet details above.'
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 order-1 sm:order-2">
              {modalMode === 'view' && selectedId ? (
                <>
                  <button
                    onClick={() => openEdit(selectedId)}
                    className="px-4 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-800 inline-flex items-center justify-center gap-2"
                  >
                    <Pencil className="w-4 h-4" />
                    Edit
                  </button>
                  <button
                    onClick={closeModal}
                    className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
                  >
                    Close
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={closeModal}
                    className="px-4 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-800"
                    disabled={loading}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={onSave}
                    className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span className="hidden sm:inline">{modalMode === 'create' ? 'Creating...' : 'Saving...'}</span>
                      </>
                    ) : (
                      <span>{modalMode === 'create' ? 'Create Submission' : 'Save Changes'}</span>
                    )}
                  </button>
                </>
              )}
            </div>
          </div>
        }
      >
        {/* Form layout */}
        <div className="space-y-8">
          {/* Header Section */}
          <div className="rounded-lg border border-gray-200 p-5">
            <div className="text-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">OPTOPLAST CC.</h2>
              <p className="text-sm text-gray-600">F-03-01-01 • REV. 08</p>
              
              {/* Show timestamps for existing submissions */}
              {modalMode !== 'create' && selectedSubmission && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-gray-600">
                    <div className="text-center">
                      <div className="font-medium text-gray-700">Created</div>
                      <div>{new Date(selectedSubmission.createdAt).toLocaleDateString()}</div>
                      <div>{new Date(selectedSubmission.createdAt).toLocaleTimeString()}</div>
                    </div>
                    <div className="text-center">
                      <div className="font-medium text-gray-700 flex items-center justify-center gap-1">
                        Last Updated
                        {/* Show indicator if updated recently (within last hour) */}
                        {new Date().getTime() - new Date(selectedSubmission.updatedAt).getTime() < 3600000 && (
                          <span className="w-2 h-2 bg-green-500 rounded-full" title="Recently updated"></span>
                        )}
                      </div>
                      <div>{new Date(selectedSubmission.updatedAt).toLocaleDateString()}</div>
                      <div>{new Date(selectedSubmission.updatedAt).toLocaleTimeString()}</div>
                    </div>
                  </div>
                  
                  {/* Show submission ID for reference */}
                  <div className="mt-2 text-center">
                    <span className="text-xs text-gray-400">ID: {selectedSubmission.id}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <FieldLabel>DATE</FieldLabel>
                <TextInput
                  value={form.date}
                  onChange={(v) => setForm((s) => ({ ...s, date: v }))}
                  type="date"
                  max={getCurrentDate()}
                  disabled={isReadOnly}
                  required
                  error={errors.date}
                />
                {!isReadOnly && (
                  <p className="text-xs text-gray-500 mt-1">
                    Cannot select future dates
                  </p>
                )}
              </div>

              <div>
                <FieldLabel>MACHINE NUMBER</FieldLabel>
                <TextInput
                  value={form.machineNumber}
                  onChange={(v) => setForm((s) => ({ ...s, machineNumber: v }))}
                  placeholder="e.g. M-001"
                  disabled={isReadOnly}
                  required
                  error={errors.machineNumber}
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-1">
                <FieldLabel>WORK ITEM</FieldLabel>
                {isReadOnly ? (
                  <TextInput
                    value={form.workItem}
                    onChange={() => {}}
                    disabled
                  />
                ) : (
                  <select
                    value={form.workItem}
                    onChange={(e) => setForm((s) => ({ ...s, workItem: e.target.value }))}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.workItem ? 'border-red-300' : 'border-gray-200'
                    } bg-white`}
                    required
                  >
                    <option value="">Select work item...</option>
                    {WORK_ITEMS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                )}
                {errors.workItem && <p className="text-xs text-red-600 mt-1">{errors.workItem}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
              <div>
                <FieldLabel>EMPLOYEE NUMBER</FieldLabel>
                <TextInput
                  value={form.employeeNumber}
                  onChange={(v) => setForm((s) => ({ ...s, employeeNumber: v }))}
                  placeholder="e.g. EMP-001"
                  disabled={isReadOnly}
                  required
                  error={errors.employeeNumber}
                />
              </div>

              <div>
                <FieldLabel>SIGNATURE</FieldLabel>
                <TextInput
                  value={form.signature}
                  onChange={(v) => setForm((s) => ({ ...s, signature: v }))}
                  placeholder="Enter signature"
                  disabled={isReadOnly}
                  required
                  error={errors.signature}
                />
              </div>

              <div>
                <FieldLabel>By</FieldLabel>
                <Input
                  value={session?.user?.name || 'K. Valentyn'}
                  onChange={() => {}} // Read-only
                  disabled={true}
                  className="bg-gray-50"
                />
                <p className="text-xs text-gray-500 mt-1">Current logged-in user</p>
              </div>
            </div>
          </div>

          {/* Picture Upload Section (UI only - no functionality) */}
          <div className="rounded-lg border border-gray-200 p-5">
            <SectionTitle title="PRODUCTION PICTURE" subtitle="Upload a photo of the production (optional)" />
            
            <div className="space-y-4">
              {form.pictureUrl || imagePreview ? (
                <div className="relative">
                  <img
                    src={imagePreview || form.pictureUrl}
                    alt="Production"
                    className="w-full h-64 object-cover rounded-lg border border-gray-300"
                  />
                  {!isReadOnly && (
                    <button
                      type="button"
                      onClick={handleImageRemove}
                      className="absolute top-2 right-2 p-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors"
                      disabled={loading}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ) : (
                <div className="flex items-center justify-center w-full">
                  <label
                    htmlFor="picture-upload"
                    className={`flex flex-col items-center justify-center w-full h-64 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors ${
                      isReadOnly || loading ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                  >
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <svg
                        className="w-10 h-10 mb-3 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                        />
                      </svg>
                      <p className="mb-2 text-sm text-gray-600">
                        <span className="font-semibold">
                          {loading ? 'Uploading...' : 'Click to upload'}
                        </span>
                      </p>
                      <p className="text-xs text-gray-500">PNG, JPG, GIF up to 2MB</p>
                    </div>
                    <input
                      id="picture-upload"
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={isReadOnly || loading}
                    />
                  </label>
                </div>
              )}
            </div>
          </div>

          {/* Production Table */}
          <div className="rounded-lg border border-gray-200 p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-3">
              <SectionTitle title="MACHINE PRODUCTION SHEET" />
              {!isReadOnly && (
                <button
                  type="button"
                  onClick={addTimeSlot}
                  className="flex items-center justify-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm w-full sm:w-auto"
                >
                  <Plus className="w-4 h-4" />
                  Add Time Entry
                </button>
              )}
            </div>

            <div className="overflow-x-auto -mx-5 sm:mx-0">
              <div className="min-w-full inline-block align-middle px-5 sm:px-0">
                <table className="w-full border border-gray-300 min-w-[800px]">
                <thead>
                  <tr className="bg-gray-50">
                    {!isReadOnly && <th className="border border-gray-300 px-2 py-1 text-xs font-semibold text-gray-700 w-16">Actions</th>}
                    <th className="border border-gray-300 px-2 py-1 text-xs font-semibold text-gray-700 w-20">TIME</th>
                    <th className="border border-gray-300 px-2 py-1 text-xs font-semibold text-gray-700 w-24">ITEM</th>
                    <th className="border border-gray-300 px-2 py-1 text-xs font-semibold text-gray-700 w-20">OP/AUTO</th>
                    <th className="border border-gray-300 px-2 py-1 text-xs font-semibold text-gray-700 w-16">CYCLE</th>
                    <th className="border border-gray-300 px-2 py-1 text-xs font-semibold text-gray-700 w-20">COUNTER</th>
                    <th className="border border-gray-300 px-2 py-1 text-xs font-semibold text-gray-700 w-20">GOOD Qty</th>
                    <th className="border border-gray-300 px-2 py-1 text-xs font-semibold text-gray-700 w-20">REJECTS Qty</th>
                    <th className="border border-gray-300 px-2 py-1 text-xs font-semibold text-gray-700 w-20">REJECT %</th>
                    <th className="border border-gray-300 px-2 py-1 text-xs font-semibold text-gray-700 w-32">COMMENTS/MEASUREMENTS</th>
                    <th className="border border-gray-300 px-2 py-1 text-xs font-semibold text-gray-700 w-20">QC Check</th>
                  </tr>
                </thead>
                <tbody>
                  {form.timeSlots
                    .filter((slot) => {
                      // In view mode, only show rows with data
                      if (modalMode === 'view') {
                        return hasTimeSlotData(slot);
                      }
                      // In create/edit mode, show all rows
                      return true;
                    })
                    .map((slot, index) => {
                    const isFutureTime = isTimeSlotInFuture(slot.time, form.date);
                    
                    // Calculate reject percentage for this specific slot only
                    const currentSlotGoodQty = slot.goodQty || '';
                    const currentSlotRejectsQty = slot.rejectsQty || '';
                    const rejectPercentage = calculateRejectPercentage(currentSlotGoodQty, currentSlotRejectsQty);
                    const hasHighRejects = rejectPercentage > 2;
                    
                    return (
                    <tr key={`${index}-${slot.time}`} className={`${isFutureTime ? 'bg-red-50' : ''} ${hasHighRejects ? 'bg-yellow-50 border-2 border-yellow-400' : ''}`}>
                      {!isReadOnly && (
                        <td className="border border-gray-300 px-1 py-1">
                          <div className="flex flex-col gap-1">
                            <button
                              type="button"
                              onClick={() => moveTimeSlotUp(index)}
                              disabled={index === 0}
                              className="p-1 text-gray-500 hover:text-gray-700 disabled:opacity-30"
                              title="Move up"
                            >
                              <ChevronUp className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveTimeSlotDown(index)}
                              disabled={index === form.timeSlots.length - 1}
                              className="p-1 text-gray-500 hover:text-gray-700 disabled:opacity-30"
                              title="Move down"
                            >
                              <ChevronDown className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeTimeSlot(index)}
                              className="p-1 text-red-500 hover:text-red-700"
                              title="Remove"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </td>
                      )}
                      <td className="border border-gray-300 px-2 py-1">
                        {isReadOnly ? (
                          <div className="text-xs">{slot.time || '—'}</div>
                        ) : (
                          <select
                            value={slot.time}
                            onChange={(e) => updateTimeSlot(index, 'time', e.target.value)}
                            disabled={isFutureTime}
                            className={`w-full px-1 py-1 border-0 bg-transparent text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 ${
                              isFutureTime ? 'text-red-600 font-medium' : ''
                            }`}
                          >
                            <option value="">Select...</option>
                            {TIME_SLOTS.map(time => (
                              <option key={time} value={time}>{time}</option>
                            ))}
                          </select>
                        )}
                        {isFutureTime && (
                          <p className="text-xs text-red-600 mt-1">⚠️ Future</p>
                        )}
                      </td>
                      <td className="border border-gray-300 px-2 py-1">
                        <TextInput
                          value={slot.item}
                          onChange={(v) => updateTimeSlot(index, 'item', v)}
                          disabled={isReadOnly || isFutureTime}
                          className={`border-0 text-xs ${isFutureTime ? 'bg-gray-100 text-gray-400' : ''}`}
                        />
                      </td>
                      <td className="border border-gray-300 px-2 py-1">
                        {isReadOnly ? (
                          <div className="text-xs">{slot.opAuto || '—'}</div>
                        ) : (
                          <select
                            value={slot.opAuto}
                            onChange={(e) => updateTimeSlot(index, 'opAuto', e.target.value)}
                            disabled={isFutureTime}
                            className={`w-full px-1 py-1 border-0 bg-transparent text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 ${
                              isFutureTime ? 'bg-gray-100 text-gray-400' : ''
                            }`}
                          >
                            <option value="">Select...</option>
                            <option value="OP">OP</option>
                            <option value="AUTO">AUTO</option>
                          </select>
                        )}
                      </td>
                      <td className="border border-gray-300 px-2 py-1">
                        <TextInput
                          value={slot.cycle}
                          onChange={(v) => updateTimeSlot(index, 'cycle', v)}
                          disabled={isReadOnly || isFutureTime}
                          className={`border-0 text-xs ${isFutureTime ? 'bg-gray-100 text-gray-400' : ''}`}
                          placeholder="0"
                        />
                      </td>
                      <td className="border border-gray-300 px-2 py-1">
                        <TextInput
                          value={slot.counter}
                          onChange={(v) => updateTimeSlot(index, 'counter', v)}
                          disabled={isReadOnly || isFutureTime}
                          className={`border-0 text-xs ${isFutureTime ? 'bg-gray-100 text-gray-400' : ''}`}
                        />
                      </td>
                      <td className="border border-gray-300 px-2 py-1">
                        <TextInput
                          value={slot.goodQty}
                          onChange={(v) => updateTimeSlot(index, 'goodQty', v)}
                          disabled={isReadOnly || isFutureTime}
                          className={`border-0 text-xs ${isFutureTime ? 'bg-gray-100 text-gray-400' : ''}`}
                        />
                      </td>
                      <td className="border border-gray-300 px-2 py-1">
                        <TextInput
                          value={slot.rejectsQty}
                          onChange={(v) => updateTimeSlot(index, 'rejectsQty', v)}
                          disabled={isReadOnly || isFutureTime}
                          className={`border-0 text-xs ${isFutureTime ? 'bg-gray-100 text-gray-400' : ''}`}
                        />
                      </td>
                      <td className={`border border-gray-300 px-2 py-1 text-center font-medium ${hasHighRejects ? 'text-red-600' : 'text-gray-700'}`}>
                        <div className="text-xs">
                          {currentSlotGoodQty || currentSlotRejectsQty ? (
                            <>
                              {rejectPercentage.toFixed(2)}%
                              {hasHighRejects && <span className="ml-1">⚠️</span>}
                            </>
                          ) : (
                            '—'
                          )}
                        </div>
                      </td>
                      <td className="border border-gray-300 px-2 py-1">
                        <TextArea
                          value={slot.comments}
                          onChange={(v) => updateTimeSlot(index, 'comments', v)}
                          disabled={isReadOnly || isFutureTime}
                          className={`border-0 text-xs ${isFutureTime ? 'bg-gray-100 text-gray-400' : ''}`}
                          rows={1}
                        />
                      </td>
                      <td className="border border-gray-300 px-2 py-1">
                        <TextInput
                          value={slot.qcCheck}
                          onChange={(v) => updateTimeSlot(index, 'qcCheck', v)}
                          disabled={isReadOnly || isFutureTime}
                          className={`border-0 text-xs ${isFutureTime ? 'bg-gray-100 text-gray-400' : ''}`}
                        />
                      </td>
                    </tr>
                    );
                  })}
                  
                  {/* Show message when no time slots */}
                  {form.timeSlots.length === 0 && (
                    <tr>
                      <td colSpan={isReadOnly ? 10 : 11} className="border border-gray-300 px-3 py-8 text-center text-gray-500">
                        {modalMode === 'view' 
                          ? 'No items recorded for this submission'
                          : 'No time entries yet. Click "Add Time Entry" to get started.'
                        }
                      </td>
                    </tr>
                  )}
                  
                  {/* Show message when no data rows in view mode */}
                  {modalMode === 'view' && form.timeSlots.length > 0 && form.timeSlots.filter(hasTimeSlotData).length === 0 && (
                    <tr>
                      <td colSpan={10} className="border border-gray-300 px-3 py-8 text-center text-gray-500">
                        No items recorded for this submission
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              </div>
            </div>

            {/* Bottom Section */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
              <div>
                <FieldLabel>DATE</FieldLabel>
                <TextInput
                  value={form.date}
                  onChange={(v) => setForm((s) => ({ ...s, date: v }))}
                  type="date"
                  max={getCurrentDate()}
                  disabled={isReadOnly}
                />
                {!isReadOnly && (
                  <p className="text-xs text-gray-500 mt-1">
                    Cannot select future dates
                  </p>
                )}
              </div>

              <div>
                <FieldLabel>Start-up cleared</FieldLabel>
                <TextInput
                  value={form.startupCleared}
                  onChange={(v) => setForm((s) => ({ ...s, startupCleared: v }))}
                  placeholder="Enter name"
                  disabled={isReadOnly}
                  required
                  error={errors.startupCleared}
                />
              </div>

              <div>
                <FieldLabel>MQR Sign-off</FieldLabel>
                <TextInput
                  value={form.mqrSignOff}
                  onChange={(v) => setForm((s) => ({ ...s, mqrSignOff: v }))}
                  placeholder={session?.user?.name || "Enter name"}
                  disabled={isReadOnly}
                  required
                  error={errors.mqrSignOff}
                />
                {!isReadOnly && (
                  <p className="text-xs text-gray-500 mt-1">
                    Defaults to: {session?.user?.name || 'K. Valentyn'}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </ModalShell>
    </div>
  );
}
