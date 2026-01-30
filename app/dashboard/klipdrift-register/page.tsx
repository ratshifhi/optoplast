'use client';

import { useMemo, useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Search, Filter, Plus, Trash2, Pencil, Eye, X, FileText, ChevronUp, ChevronDown } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { getUserRole, canManageUsers } from '@/lib/auth-utils';
import { usePersistedEmail } from '@/lib/email-persistence';
import { ClientPDFService } from '@/lib/client-pdf-service';
import { 
  klipdriftRegisterService,
  type KlipdriftRegisterSheet,
  type CreateKlipdriftRegisterData,
  type UpdateKlipdriftRegisterData,
  type KlipdriftRegisterEntry,
  KlipdriftRegisterError,
  klipdriftRegisterUtils
} from '@/lib/klipdrift-register-service';

// Get current date for validation
const getCurrentDate = () => {
  return new Date().toISOString().split('T')[0];
};

const EMPTY_ENTRY: KlipdriftRegisterEntry = {
  dateTime: '',
  batch: '',
  bagNumber: '',
  batchId: '',
  bagWeightBeforeGassing: '',
  bagWeightAfterGassing: '',
};

const EMPTY_FORM: CreateKlipdriftRegisterData = {
  formNumber: 'F-03-01-06',
  revision: 'Rev.0',
  date: '24/11/2025',
  byKValentyn: 'K. Valentyn',
  entries: [],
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
  step,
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
  step?: string;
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
        step={step}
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

export default function KlipdriftRegister() {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Active' | 'Inactive'>('all');

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<ModalMode>('create');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Form state
  const [form, setForm] = useState<CreateKlipdriftRegisterData>({ ...EMPTY_FORM });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Data state
  const [sheets, setSheets] = useState<KlipdriftRegisterSheet[]>([]);
  
  // Email state for PDF reports (persisted)
  const { emailForPdf, handleEmailChange, clearEmail } = usePersistedEmail();

  // Get session for current user
  const { data: session } = useSession();

  // Get current user role for permission checks
  const currentUserRole = getUserRole(session);
  const canDelete = canManageUsers(currentUserRole); // Only admin and manager can delete

  const selectedSheet = useMemo(
    () => sheets.find((s) => s.id === selectedId) ?? null,
    [sheets, selectedId]
  );

  // Load data on component mount
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await klipdriftRegisterService.getAll();
      
      // Add timestamps if missing
      const migratedData = data.map(sheet => {
        const now = new Date().toISOString();
        return {
          ...sheet,
          createdAt: sheet.createdAt || now,
          updatedAt: sheet.updatedAt || now,
        };
      });
      
      setSheets(migratedData);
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
    let filtered = sheets;
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter((s) => s.status === statusFilter);
    }

    if (query.trim()) {
      const q = query.trim().toLowerCase();
      filtered = filtered.filter((s) => {
        const haystack = [
          s.formNumber,
          s.date,
          s.byKValentyn,
          ...s.entries.map(entry => entry.batch),
          ...s.entries.map(entry => entry.bagNumber),
          ...s.entries.map(entry => entry.batchId),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        return haystack.includes(q);
      });
    }

    return filtered.sort((a, b) => (a.date > b.date ? -1 : 1));
  }, [sheets, query, statusFilter]);

  function openCreate() {
    setModalMode('create');
    setSelectedId(null);
    
    const currentDate = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const newForm = { 
      ...EMPTY_FORM, 
      date: currentDate,
      byKValentyn: session?.user?.name || 'K. Valentyn'
    };
    
    setForm(newForm);
    setErrors({});
    setModalOpen(true);
  }

  function openView(id: string) {
    const s = sheets.find((x) => x.id === id);
    if (!s) return;
    setModalMode('view');
    setSelectedId(id);
    setForm({ ...s });
    setErrors({});
    setModalOpen(true);
  }

  function openEdit(id: string) {
    const s = sheets.find((x) => x.id === id);
    if (!s) return;
    setModalMode('edit');
    setSelectedId(id);
    setForm({ ...s });
    setErrors({});
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
  }

  function validate(current: CreateKlipdriftRegisterData) {
    const e: Record<string, string> = {};

    if (!current.date.trim()) e.date = 'Date is required.';
    if (!current.byKValentyn.trim()) e.byKValentyn = 'Supervisor name is required.';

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

      if (modalMode === 'create') {
        console.log('Creating new klipdrift register sheet...');
        const record = await klipdriftRegisterService.create(form);
        console.log('Klipdrift register sheet created successfully:', record);
        setSheets((prev) => [record, ...prev]);
        
        // Send PDF email if email is provided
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
                recordId: record.id,
                recordType: 'klipdrift-register',
                recordData: record
              }),
            });

            if (!response.ok) {
              console.error('Failed to send PDF email:', response.statusText);
            } else {
              console.log('PDF email sent successfully');
            }
          } catch (emailError) {
            console.error('Error sending PDF email:', emailError);
            // Don't fail the save operation if email fails
          }
        }
        
        setModalOpen(false);
        return;
      }

      if (modalMode === 'edit' && selectedId) {
        console.log('Updating existing klipdrift register sheet:', selectedId);
        const updated = await klipdriftRegisterService.update(selectedId, form);
        console.log('Klipdrift register sheet updated successfully:', updated);
        setSheets((prev) =>
          prev.map((s) => (s.id === selectedId ? updated : s))
        );
        
        // Send PDF email if email is provided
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
                recordId: updated.id,
                recordType: 'klipdrift-register',
                recordData: updated
              }),
            });

            if (!response.ok) {
              console.error('Failed to send PDF email:', response.statusText);
            } else {
              console.log('PDF email sent successfully');
            }
          } catch (emailError) {
            console.error('Error sending PDF email:', emailError);
            // Don't fail the save operation if email fails
          }
        }
        
        setModalOpen(false);
      }
    } catch (err: any) {
      console.error('Error in onSave:', err);
      if (err?.code === 'STORAGE_UNAVAILABLE') {
        setError('localStorage is not available. Please check your browser settings and ensure you\'re not in private/incognito mode.');
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to save klipdrift register sheet');
      }
    } finally {
      setLoading(false);
    }
  }

  async function onDelete(id: string) {
    const s = sheets.find((x) => x.id === id);
    if (!s) return;

    const yes = window.confirm(`Delete klipdrift register sheet for "${s.date}"? This cannot be undone.`);
    if (!yes) return;

    try {
      setLoading(true);
      setError(null);
      await klipdriftRegisterService.delete(id);
      setSheets((prev) => prev.filter((x) => x.id !== id));
      
      if (selectedId === id) {
        setSelectedId(null);
        setModalOpen(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete klipdrift register sheet');
      console.error('Error deleting klipdrift register sheet:', err);
    } finally {
      setLoading(false);
    }
  }

  function downloadPDF(record: KlipdriftRegisterSheet) {
    try {
      ClientPDFService.generateFormPDF(record, 'Klipdrift Register', 'klipdrift-register');
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    }
  }

  const isReadOnly = modalMode === 'view';

  // Helper function to check if an entry has any data
  const hasEntryData = (entry: KlipdriftRegisterEntry): boolean => {
    return !!(entry.dateTime && entry.dateTime.trim());
  };

  function updateEntry(index: number, field: keyof KlipdriftRegisterEntry, value: string) {
    const updatedEntries = [...form.entries];
    updatedEntries[index] = { ...updatedEntries[index], [field]: value };
    setForm((prev) => ({ ...prev, entries: updatedEntries }));
  }

  function addEntry() {
    const newEntry: KlipdriftRegisterEntry = { ...EMPTY_ENTRY };
    setForm((prev) => ({ 
      ...prev, 
      entries: [...prev.entries, newEntry] 
    }));
  }

  function removeEntry(index: number) {
    setForm((prev) => ({ 
      ...prev, 
      entries: prev.entries.filter((_, i) => i !== index) 
    }));
  }

  function moveEntryUp(index: number) {
    if (index === 0) return;
    const updatedEntries = [...form.entries];
    [updatedEntries[index - 1], updatedEntries[index]] = [updatedEntries[index], updatedEntries[index - 1]];
    setForm((prev) => ({ ...prev, entries: updatedEntries }));
  }

  function moveEntryDown(index: number) {
    if (index === form.entries.length - 1) return;
    const updatedEntries = [...form.entries];
    [updatedEntries[index], updatedEntries[index + 1]] = [updatedEntries[index + 1], updatedEntries[index]];
    setForm((prev) => ({ ...prev, entries: updatedEntries }));
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Klipdrift Product Line Register</h1>
        <button
          onClick={openCreate}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors w-full sm:w-auto"
        >
          <Plus className="w-5 h-5" />
          <span className="sm:inline">New Register</span>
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
                placeholder="Search registers..."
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
            <p>Loading registers...</p>
          </div>
        ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Date</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Form Number</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Supervisor</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Entries</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Status</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Created</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Updated</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => (
                  <tr key={s.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-4 text-sm text-gray-900">{s.date || '—'}</td>
                    <td className="py-4 px-4 text-sm text-gray-900">{s.formNumber || '—'}</td>
                    <td className="py-4 px-4 text-sm text-gray-900">{s.byKValentyn || '—'}</td>
                    <td className="py-4 px-4 text-sm text-gray-900">
                      {s.entries.filter(hasEntryData).length} entries
                    </td>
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
                      {query || statusFilter !== 'all' ? 'No registers found. Try changing your search or filters.' : 'No registers yet. Create your first register!'}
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
                    <h3 className="font-semibold text-gray-900">{s.formNumber || 'Unknown Form'}</h3>
                    <p className="text-sm text-gray-600">{s.date || 'No date'}</p>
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
                    <span className="text-gray-500">Supervisor:</span>
                    <p className="font-medium">{s.byKValentyn || '—'}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Entries:</span>
                    <p className="font-medium">{s.entries.filter(hasEntryData).length}</p>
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
                <p>{query || statusFilter !== 'all' ? 'No registers found. Try changing your search or filters.' : 'No registers yet. Create your first register!'}</p>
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
          modalMode === 'create' ? 'New Klipdrift Register' : modalMode === 'edit' ? 'Edit Klipdrift Register' : 'Klipdrift Register Details'
        }
        subtitle={
          modalMode === 'view'
            ? 'View register details (read-only)'
            : 'Fill in the Klipdrift product line register'
        }
        onClose={closeModal}
        footer={
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-gray-500 order-2 sm:order-1">
              {modalMode !== 'create' && selectedSheet ? (
                <div className="space-y-1">
                  <div>
                    <span className="font-medium">Created:</span> {new Date(selectedSheet.createdAt).toLocaleDateString()} at {new Date(selectedSheet.createdAt).toLocaleTimeString()}
                  </div>
                  <div>
                    <span className="font-medium">Updated:</span> {new Date(selectedSheet.updatedAt).toLocaleDateString()} at {new Date(selectedSheet.updatedAt).toLocaleTimeString()}
                  </div>
                </div>
              ) : (
                'Fill in the Klipdrift product line register details above.'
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
                      <span>{modalMode === 'create' ? 'Create Register' : 'Save Changes'}</span>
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
              <h2 className="text-xl font-bold text-gray-900">Optoplast CC</h2>
              <h3 className="text-lg font-semibold text-gray-800 mt-2">Klipdrift Product Line: Cap, Bag, Weight Register</h3>
              <p className="text-sm text-gray-600">F-03-01-06 • Rev.0 • Date: 24/11/2025</p>
              
              {/* Show timestamps for existing sheets */}
              {modalMode !== 'create' && selectedSheet && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-gray-600">
                    <div className="text-center">
                      <div className="font-medium text-gray-700">Created</div>
                      <div>{new Date(selectedSheet.createdAt).toLocaleDateString()}</div>
                      <div>{new Date(selectedSheet.createdAt).toLocaleTimeString()}</div>
                    </div>
                    <div className="text-center">
                      <div className="font-medium text-gray-700 flex items-center justify-center gap-1">
                        Last Updated
                        {new Date().getTime() - new Date(selectedSheet.updatedAt).getTime() < 3600000 && (
                          <span className="w-2 h-2 bg-green-500 rounded-full" title="Recently updated"></span>
                        )}
                      </div>
                      <div>{new Date(selectedSheet.updatedAt).toLocaleDateString()}</div>
                      <div>{new Date(selectedSheet.updatedAt).toLocaleTimeString()}</div>
                    </div>
                  </div>
                  
                  {selectedSheet.id && (
                    <div className="mt-2 text-center">
                      <span className="text-xs text-gray-400">ID: {selectedSheet.id}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel>Date</FieldLabel>
                <TextInput
                  value={form.date}
                  onChange={(v) => setForm((s) => ({ ...s, date: v }))}
                  placeholder="DD/MM/YYYY"
                  disabled={isReadOnly}
                  required
                  error={errors.date}
                />
                {!isReadOnly && (
                  <p className="text-xs text-gray-500 mt-1">
                    Format: DD/MM/YYYY (e.g., 24/11/2025)
                  </p>
                )}
              </div>

              <div>
                <FieldLabel>By: (Supervisor)</FieldLabel>
                <TextInput
                  value={form.byKValentyn}
                  onChange={(v) => setForm((s) => ({ ...s, byKValentyn: v }))}
                  placeholder={session?.user?.name || "K. Valentyn"}
                  disabled={isReadOnly}
                  required
                  error={errors.byKValentyn}
                />
                {!isReadOnly && (
                  <p className="text-xs text-gray-500 mt-1">
                    Defaults to: {session?.user?.name || 'K. Valentyn'}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Product Line Register Table */}
          <div className="rounded-lg border border-gray-200 p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-3">
              <SectionTitle title="PRODUCT LINE ENTRIES" />
              {!isReadOnly && (
                <button
                  type="button"
                  onClick={addEntry}
                  className="flex items-center justify-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm w-full sm:w-auto"
                >
                  <Plus className="w-4 h-4" />
                  Add Entry
                </button>
              )}
            </div>

            <div className="overflow-x-auto -mx-5 sm:mx-0">
              <div className="min-w-full inline-block align-middle px-5 sm:px-0">
                <table className="w-full border border-gray-300 min-w-[1000px]">
                <thead>
                  <tr className="bg-gray-50">
                    {!isReadOnly && <th className="border border-gray-300 px-2 py-1 text-xs font-semibold text-gray-700 w-16">Actions</th>}
                    <th className="border border-gray-300 px-2 py-1 text-xs font-semibold text-gray-700 w-32">Date and Time</th>
                    <th className="border border-gray-300 px-2 py-1 text-xs font-semibold text-gray-700 w-24">Batch</th>
                    <th className="border border-gray-300 px-2 py-1 text-xs font-semibold text-gray-700 w-24">Bag Number</th>
                    <th className="border border-gray-300 px-2 py-1 text-xs font-semibold text-gray-700 w-24">Batch ID</th>
                    <th className="border border-gray-300 px-2 py-1 text-xs font-semibold text-gray-700 w-32">Bag Weight Before Gassing</th>
                    <th className="border border-gray-300 px-2 py-1 text-xs font-semibold text-gray-700 w-32">Bag Weight after Gassing</th>
                    <th className="border border-gray-300 px-2 py-1 text-xs font-semibold text-gray-700 w-24">Weight Diff</th>
                  </tr>
                </thead>
                <tbody>
                  {form.entries
                    .filter((entry) => {
                      // In view mode, only show rows with data
                      if (modalMode === 'view') {
                        return hasEntryData(entry);
                      }
                      // In create/edit mode, show all rows
                      return true;
                    })
                    .map((entry, index) => {
                      const weightDiff = klipdriftRegisterUtils.calculateWeightDifference(
                        entry.bagWeightBeforeGassing,
                        entry.bagWeightAfterGassing
                      );
                      
                      return (
                    <tr key={index}>
                      {!isReadOnly && (
                        <td className="border border-gray-300 px-1 py-1">
                          <div className="flex flex-col gap-1">
                            <button
                              type="button"
                              onClick={() => moveEntryUp(index)}
                              disabled={index === 0}
                              className="p-1 text-gray-500 hover:text-gray-700 disabled:opacity-30"
                              title="Move up"
                            >
                              <ChevronUp className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveEntryDown(index)}
                              disabled={index === form.entries.length - 1}
                              className="p-1 text-gray-500 hover:text-gray-700 disabled:opacity-30"
                              title="Move down"
                            >
                              <ChevronDown className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeEntry(index)}
                              className="p-1 text-red-500 hover:text-red-700"
                              title="Remove"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </td>
                      )}
                      <td className="border border-gray-300 px-2 py-1">
                        <TextInput
                          value={entry.dateTime}
                          onChange={(v) => updateEntry(index, 'dateTime', v)}
                          type="datetime-local"
                          disabled={isReadOnly}
                          className="border-0 text-xs"
                        />
                      </td>
                      <td className="border border-gray-300 px-2 py-1">
                        <TextInput
                          value={entry.batch}
                          onChange={(v) => updateEntry(index, 'batch', v)}
                          disabled={isReadOnly}
                          className="border-0 text-xs"
                          placeholder="Batch"
                        />
                      </td>
                      <td className="border border-gray-300 px-2 py-1">
                        <TextInput
                          value={entry.bagNumber}
                          onChange={(v) => updateEntry(index, 'bagNumber', v)}
                          disabled={isReadOnly}
                          className="border-0 text-xs"
                          placeholder="Bag #"
                        />
                      </td>
                      <td className="border border-gray-300 px-2 py-1">
                        <TextInput
                          value={entry.batchId}
                          onChange={(v) => updateEntry(index, 'batchId', v)}
                          disabled={isReadOnly}
                          className="border-0 text-xs"
                          placeholder="Batch ID"
                        />
                      </td>
                      <td className="border border-gray-300 px-2 py-1">
                        <TextInput
                          value={entry.bagWeightBeforeGassing}
                          onChange={(v) => updateEntry(index, 'bagWeightBeforeGassing', v)}
                          disabled={isReadOnly}
                          className="border-0 text-xs"
                          placeholder="Weight (kg)"
                          type="number"
                          step="0.01"
                        />
                      </td>
                      <td className="border border-gray-300 px-2 py-1">
                        <TextInput
                          value={entry.bagWeightAfterGassing}
                          onChange={(v) => updateEntry(index, 'bagWeightAfterGassing', v)}
                          disabled={isReadOnly}
                          className="border-0 text-xs"
                          placeholder="Weight (kg)"
                          type="number"
                          step="0.01"
                        />
                      </td>
                      <td className="border border-gray-300 px-2 py-1 text-center">
                        <span className={`text-xs font-medium ${
                          weightDiff > 0 ? 'text-green-600' : weightDiff < 0 ? 'text-red-600' : 'text-gray-600'
                        }`}>
                          {weightDiff !== 0 ? `${weightDiff > 0 ? '+' : ''}${weightDiff.toFixed(2)} kg` : '—'}
                        </span>
                      </td>
                    </tr>
                  )})}
                  
                  {/* Show message when no entries */}
                  {form.entries.length === 0 && (
                    <tr>
                      <td colSpan={isReadOnly ? 7 : 8} className="border border-gray-300 px-3 py-8 text-center text-gray-500">
                        {modalMode === 'view' 
                          ? 'No entries recorded for this register'
                          : 'No entries yet. Click "Add Entry" to get started.'
                        }
                      </td>
                    </tr>
                  )}
                  
                  {/* Show message when no data rows in view mode */}
                  {modalMode === 'view' && form.entries.length > 0 && form.entries.filter(hasEntryData).length === 0 && (
                    <tr>
                      <td colSpan={7} className="border border-gray-300 px-3 py-8 text-center text-gray-500">
                        No entries recorded for this register
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              </div>
            </div>
          </div>
        </div>
      </ModalShell>
    </div>
  );
}