'use client';

import { useMemo, useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Search, Filter, Plus, Trash2, Pencil, Eye, X, FileText, ChevronUp, ChevronDown, Truck, Package } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { getUserRole, canManageUsers } from '@/lib/auth-utils';
import { usePersistedEmail } from '@/lib/email-persistence';
import { 
  deliveryNoteService,
  type DeliveryNote,
  type CreateDeliveryNoteData,
  type UpdateDeliveryNoteData,
  type DeliveryNoteItem,
  DeliveryNoteError,
  deliveryNoteUtils,
  DELIVERY_METHODS,
  PRODUCT_UNITS,
  DELIVERY_STATUSES
} from '@/lib/delivery-note-service';

// Get current date for validation
const getCurrentDate = () => {
  return new Date().toISOString().split('T')[0];
};

const EMPTY_FORM: CreateDeliveryNoteData = {
  deliveryNoteNumber: '',
  date: '',
  deliveryDate: '',
  deliveryTime: '',
  customerName: '',
  customerCode: '',
  customerContact: '',
  customerEmail: '',
  deliveryAddress: '',
  deliveryCity: '',
  deliveryPostalCode: '',
  deliveryInstructions: '',
  driverName: '',
  vehicleNumber: '',
  deliveryMethod: 'Standard Delivery',
  items: [],
  customerSignature: '',
  driverSignature: '',
  deliveredBy: '',
  receivedBy: '',
  deliveryStatus: 'Pending',
  notes: '',
  internalNotes: '',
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
}: {
  value: string | number;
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
        <div className="w-full max-w-[95vw] bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden max-h-[95vh] flex flex-col">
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

export default function DeliveryNotes() {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Active' | 'Inactive'>('all');
  const [deliveryStatusFilter, setDeliveryStatusFilter] = useState<'all' | 'Pending' | 'In Transit' | 'Delivered' | 'Failed' | 'Cancelled'>('all');

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<ModalMode>('create');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Form state
  const [form, setForm] = useState<CreateDeliveryNoteData>({ ...EMPTY_FORM });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Data state
  const [notes, setNotes] = useState<DeliveryNote[]>([]);
  
  // Email state for PDF reports (persisted)
  const { emailForPdf, handleEmailChange, clearEmail } = usePersistedEmail();

  // Get session for current user
  const { data: session } = useSession();

  // Get current user role for permission checks
  const currentUserRole = getUserRole(session);
  const canDelete = canManageUsers(currentUserRole); // Only admin and manager can delete

  const selectedNote = useMemo(
    () => notes.find((n) => n.id === selectedId) ?? null,
    [notes, selectedId]
  );

  // Load data on component mount
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await deliveryNoteService.getAll();
      
      // Add timestamps if missing
      const migratedData = data.map(note => {
        const now = new Date().toISOString();
        return {
          ...note,
          createdAt: note.createdAt || now,
          updatedAt: note.updatedAt || now,
        };
      });
      
      setNotes(migratedData);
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
    let filtered = notes;
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter((n) => n.status === statusFilter);
    }

    if (deliveryStatusFilter !== 'all') {
      filtered = filtered.filter((n) => n.deliveryStatus === deliveryStatusFilter);
    }

    if (query.trim()) {
      const q = query.trim().toLowerCase();
      filtered = filtered.filter((n) => {
        const haystack = [
          n.deliveryNoteNumber,
          n.customerName,
          n.customerCode,
          n.driverName,
          n.vehicleNumber,
          n.deliveryAddress,
          n.deliveryCity,
          ...n.items.map(item => item.productName),
          ...n.items.map(item => item.productCode),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        return haystack.includes(q);
      });
    }

    return filtered.sort((a, b) => (a.date > b.date ? -1 : 1));
  }, [notes, query, statusFilter, deliveryStatusFilter]);

  function openCreate() {
    setModalMode('create');
    setSelectedId(null);
    
    const currentDate = new Date().toISOString().split('T')[0];
    const newForm = { 
      ...EMPTY_FORM, 
      date: currentDate,
      deliveryDate: currentDate,
      deliveryNoteNumber: deliveryNoteUtils.generateDeliveryNoteNumber(),
      items: [deliveryNoteUtils.createEmptyItem()]
    };
    
    setForm(newForm);
    setErrors({});
    setModalOpen(true);
  }

  function openView(id: string) {
    const n = notes.find((x) => x.id === id);
    if (!n) return;
    setModalMode('view');
    setSelectedId(id);
    setForm({ ...n });
    setErrors({});
    setModalOpen(true);
  }

  function openEdit(id: string) {
    const n = notes.find((x) => x.id === id);
    if (!n) return;
    setModalMode('edit');
    setSelectedId(id);
    setForm({ ...n });
    setErrors({});
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
  }

  function validate(current: CreateDeliveryNoteData) {
    const e: Record<string, string> = {};

    if (!current.deliveryNoteNumber.trim()) e.deliveryNoteNumber = 'Delivery note number is required.';
    if (!current.date.trim()) e.date = 'Date is required.';
    if (!current.customerName.trim()) e.customerName = 'Customer name is required.';
    if (!current.deliveryAddress.trim()) e.deliveryAddress = 'Delivery address is required.';
    if (current.items.length === 0) e.items = 'At least one item is required.';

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
        console.log('Creating new delivery note...');
        const record = await deliveryNoteService.create(form);
        console.log('Delivery note created successfully:', record);
        setNotes((prev) => [record, ...prev]);
        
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
                recordType: 'delivery-notes',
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
        console.log('Updating existing delivery note:', selectedId);
        const updated = await deliveryNoteService.update(selectedId, form);
        console.log('Delivery note updated successfully:', updated);
        setNotes((prev) =>
          prev.map((n) => (n.id === selectedId ? updated : n))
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
                recordType: 'delivery-notes',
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
        setError('Failed to save delivery note');
      }
    } finally {
      setLoading(false);
    }
  }

  async function onDelete(id: string) {
    const n = notes.find((x) => x.id === id);
    if (!n) return;

    const yes = window.confirm(`Delete delivery note "${n.deliveryNoteNumber}"? This cannot be undone.`);
    if (!yes) return;

    try {
      setLoading(true);
      setError(null);
      await deliveryNoteService.delete(id);
      setNotes((prev) => prev.filter((x) => x.id !== id));
      
      if (selectedId === id) {
        setSelectedId(null);
        setModalOpen(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete delivery note');
      console.error('Error deleting delivery note:', err);
    } finally {
      setLoading(false);
    }
  }

  const isReadOnly = modalMode === 'view';

  function updateItem(index: number, field: keyof DeliveryNoteItem, value: string | number) {
    const updatedItems = [...form.items];
    updatedItems[index] = { ...updatedItems[index], [field]: value };
    
    setForm((prev) => ({ ...prev, items: updatedItems }));
  }

  function addItem() {
    const newItem = deliveryNoteUtils.createEmptyItem();
    setForm((prev) => ({ 
      ...prev, 
      items: [...prev.items, newItem] 
    }));
  }

  function removeItem(index: number) {
    setForm((prev) => ({ 
      ...prev, 
      items: prev.items.filter((_, i) => i !== index) 
    }));
  }

  function moveItemUp(index: number) {
    if (index === 0) return;
    const updatedItems = [...form.items];
    [updatedItems[index - 1], updatedItems[index]] = [updatedItems[index], updatedItems[index - 1]];
    setForm((prev) => ({ ...prev, items: updatedItems }));
  }

  function moveItemDown(index: number) {
    if (index === form.items.length - 1) return;
    const updatedItems = [...form.items];
    [updatedItems[index], updatedItems[index + 1]] = [updatedItems[index + 1], updatedItems[index]];
    setForm((prev) => ({ ...prev, items: updatedItems }));
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Delivery Notes</h1>
        <button
          onClick={openCreate}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors w-full sm:w-auto"
        >
          <Plus className="w-5 h-5" />
          <span className="sm:inline">New Delivery Note</span>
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
                placeholder="Search delivery notes..."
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

            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500 whitespace-nowrap">Delivery:</span>
              <select
                value={deliveryStatusFilter}
                onChange={(e) => setDeliveryStatusFilter(e.target.value as any)}
                className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white flex-1 sm:flex-none"
              >
                <option value="all">All</option>
                {DELIVERY_STATUSES.map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="text-center py-12 text-gray-500">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
            <p>Loading delivery notes...</p>
          </div>
        ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Delivery Note #</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Customer</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Delivery Date</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Items</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Delivery Status</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Status</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((n) => (
                  <tr key={n.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-4 text-sm text-gray-900 font-medium">{n.deliveryNoteNumber}</td>
                    <td className="py-4 px-4 text-sm text-gray-900">
                      <div>
                        <div className="font-medium">{n.customerName}</div>
                        <div className="text-xs text-gray-500">{n.customerCode}</div>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-sm text-gray-900">
                      {n.deliveryDate ? new Date(n.deliveryDate).toLocaleDateString() : '—'}
                    </td>
                    <td className="py-4 px-4 text-sm text-gray-900">
                      {n.items.length} items
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          n.deliveryStatus === 'Delivered' ? 'bg-green-100 text-green-700' :
                          n.deliveryStatus === 'In Transit' ? 'bg-blue-100 text-blue-700' :
                          n.deliveryStatus === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
                          n.deliveryStatus === 'Failed' ? 'bg-red-100 text-red-700' :
                          'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {n.deliveryStatus}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`text-sm px-3 py-1 rounded-full ${
                          n.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {n.status}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openView(n.id)}
                          className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                        >
                          View
                        </button>
                        <button
                          onClick={() => openEdit(n.id)}
                          className="text-gray-700 hover:text-gray-900 text-sm font-medium"
                        >
                          Edit
                        </button>
                        {canDelete && (
                          <button
                            onClick={() => onDelete(n.id)}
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
                    <td colSpan={7} className="text-center py-12 text-gray-500">
                      {query || statusFilter !== 'all' || deliveryStatusFilter !== 'all' ? 'No delivery notes found. Try changing your search or filters.' : 'No delivery notes yet. Create your first delivery note!'}
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="lg:hidden space-y-4">
            {filtered.map((n) => (
              <div key={n.id} className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-900">{n.deliveryNoteNumber}</h3>
                    <p className="text-sm text-gray-600">{n.customerName}</p>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        n.deliveryStatus === 'Delivered' ? 'bg-green-100 text-green-700' :
                        n.deliveryStatus === 'In Transit' ? 'bg-blue-100 text-blue-700' :
                        n.deliveryStatus === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
                        n.deliveryStatus === 'Failed' ? 'bg-red-100 text-red-700' :
                        'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {n.deliveryStatus}
                    </span>
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        n.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {n.status}
                    </span>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-3 text-sm mb-4">
                  <div>
                    <span className="text-gray-500">Delivery Date:</span>
                    <p className="font-medium">
                      {n.deliveryDate ? new Date(n.deliveryDate).toLocaleDateString() : '—'}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-500">Items:</span>
                    <p className="font-medium">{n.items.length}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Driver:</span>
                    <p className="font-medium">{n.driverName || '—'}</p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => openView(n.id)}
                    className="flex-1 px-3 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 text-sm font-medium"
                  >
                    View
                  </button>
                  <button
                    onClick={() => openEdit(n.id)}
                    className="flex-1 px-3 py-2 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 text-sm font-medium"
                  >
                    Edit
                  </button>
                  {canDelete && (
                    <button
                      onClick={() => onDelete(n.id)}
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
                <p>{query || statusFilter !== 'all' || deliveryStatusFilter !== 'all' ? 'No delivery notes found. Try changing your search or filters.' : 'No delivery notes yet. Create your first delivery note!'}</p>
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
          modalMode === 'create' ? 'New Delivery Note' : modalMode === 'edit' ? 'Edit Delivery Note' : 'Delivery Note Details'
        }
        subtitle={
          modalMode === 'view'
            ? 'View delivery note details (read-only)'
            : 'Fill in the delivery note details'
        }
        onClose={closeModal}
        footer={
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-gray-500 order-2 sm:order-1">
              {modalMode !== 'create' && selectedNote ? (
                <div className="space-y-1">
                  <div>
                    <span className="font-medium">Created:</span> {new Date(selectedNote.createdAt).toLocaleDateString()} at {new Date(selectedNote.createdAt).toLocaleTimeString()}
                  </div>
                  <div>
                    <span className="font-medium">Updated:</span> {new Date(selectedNote.updatedAt).toLocaleDateString()} at {new Date(selectedNote.updatedAt).toLocaleTimeString()}
                  </div>
                </div>
              ) : (
                'Fill in the delivery note details above.'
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
                      <span>{modalMode === 'create' ? 'Create Delivery Note' : 'Save Changes'}</span>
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
            <SectionTitle title="DELIVERY NOTE INFORMATION" />
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <FieldLabel>Delivery Note Number</FieldLabel>
                <TextInput
                  value={form.deliveryNoteNumber}
                  onChange={(v) => setForm((s) => ({ ...s, deliveryNoteNumber: v }))}
                  placeholder="DN240101-001"
                  disabled={isReadOnly}
                  required
                  error={errors.deliveryNoteNumber}
                />
              </div>

              <div>
                <FieldLabel>Date</FieldLabel>
                <TextInput
                  value={form.date}
                  onChange={(v) => setForm((s) => ({ ...s, date: v }))}
                  type="date"
                  disabled={isReadOnly}
                  required
                  error={errors.date}
                />
              </div>

              <div>
                <FieldLabel>Delivery Status</FieldLabel>
                <select
                  value={form.deliveryStatus}
                  onChange={(e) => setForm((s) => ({ ...s, deliveryStatus: e.target.value as any }))}
                  disabled={isReadOnly}
                  className="w-full px-2 py-1 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs bg-white disabled:bg-gray-50"
                >
                  {DELIVERY_STATUSES.map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Customer Information */}
          <div className="rounded-lg border border-gray-200 p-5">
            <SectionTitle title="CUSTOMER INFORMATION" />
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel>Customer Name</FieldLabel>
                <TextInput
                  value={form.customerName}
                  onChange={(v) => setForm((s) => ({ ...s, customerName: v }))}
                  placeholder="Customer name"
                  disabled={isReadOnly}
                  required
                  error={errors.customerName}
                />
              </div>

              <div>
                <FieldLabel>Customer Code</FieldLabel>
                <TextInput
                  value={form.customerCode}
                  onChange={(v) => setForm((s) => ({ ...s, customerCode: v }))}
                  placeholder="CUST001"
                  disabled={isReadOnly}
                />
              </div>

              <div>
                <FieldLabel>Contact Number</FieldLabel>
                <TextInput
                  value={form.customerContact}
                  onChange={(v) => setForm((s) => ({ ...s, customerContact: v }))}
                  placeholder="+27 11 123 4567"
                  disabled={isReadOnly}
                />
              </div>

              <div>
                <FieldLabel>Email</FieldLabel>
                <TextInput
                  value={form.customerEmail}
                  onChange={(v) => setForm((s) => ({ ...s, customerEmail: v }))}
                  type="email"
                  placeholder="customer@example.com"
                  disabled={isReadOnly}
                />
              </div>
            </div>
          </div>

          {/* Delivery Information */}
          <div className="rounded-lg border border-gray-200 p-5">
            <SectionTitle title="DELIVERY INFORMATION" />
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <FieldLabel>Delivery Address</FieldLabel>
                <TextInput
                  value={form.deliveryAddress}
                  onChange={(v) => setForm((s) => ({ ...s, deliveryAddress: v }))}
                  placeholder="Street address"
                  disabled={isReadOnly}
                  required
                  error={errors.deliveryAddress}
                />
              </div>

              <div>
                <FieldLabel>City</FieldLabel>
                <TextInput
                  value={form.deliveryCity}
                  onChange={(v) => setForm((s) => ({ ...s, deliveryCity: v }))}
                  placeholder="City"
                  disabled={isReadOnly}
                />
              </div>

              <div>
                <FieldLabel>Postal Code</FieldLabel>
                <TextInput
                  value={form.deliveryPostalCode}
                  onChange={(v) => setForm((s) => ({ ...s, deliveryPostalCode: v }))}
                  placeholder="1234"
                  disabled={isReadOnly}
                />
              </div>

              <div>
                <FieldLabel>Delivery Method</FieldLabel>
                <select
                  value={form.deliveryMethod}
                  onChange={(e) => setForm((s) => ({ ...s, deliveryMethod: e.target.value }))}
                  disabled={isReadOnly}
                  className="w-full px-2 py-1 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs bg-white disabled:bg-gray-50"
                >
                  {DELIVERY_METHODS.map(method => (
                    <option key={method} value={method}>{method}</option>
                  ))}
                </select>
              </div>

              <div>
                <FieldLabel>Delivery Date</FieldLabel>
                <TextInput
                  value={form.deliveryDate}
                  onChange={(v) => setForm((s) => ({ ...s, deliveryDate: v }))}
                  type="date"
                  disabled={isReadOnly}
                />
              </div>

              <div>
                <FieldLabel>Delivery Time</FieldLabel>
                <TextInput
                  value={form.deliveryTime}
                  onChange={(v) => setForm((s) => ({ ...s, deliveryTime: v }))}
                  type="time"
                  disabled={isReadOnly}
                />
              </div>

              <div>
                <FieldLabel>Driver Name</FieldLabel>
                <TextInput
                  value={form.driverName}
                  onChange={(v) => setForm((s) => ({ ...s, driverName: v }))}
                  placeholder="Driver name"
                  disabled={isReadOnly}
                />
              </div>

              <div>
                <FieldLabel>Vehicle Number</FieldLabel>
                <TextInput
                  value={form.vehicleNumber}
                  onChange={(v) => setForm((s) => ({ ...s, vehicleNumber: v }))}
                  placeholder="ABC 123 GP"
                  disabled={isReadOnly}
                />
              </div>
            </div>

            <div>
              <FieldLabel>Delivery Instructions</FieldLabel>
              <textarea
                value={form.deliveryInstructions}
                onChange={(e) => setForm((s) => ({ ...s, deliveryInstructions: e.target.value }))}
                placeholder="Special delivery instructions..."
                disabled={isReadOnly}
                rows={3}
                className="w-full px-2 py-1 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs bg-white disabled:bg-gray-50"
              />
            </div>
          </div>

          {/* Items Section */}
          <div className="rounded-lg border border-gray-200 p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-3">
              <SectionTitle title="DELIVERY ITEMS" />
              {!isReadOnly && (
                <button
                  type="button"
                  onClick={addItem}
                  className="flex items-center justify-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm w-full sm:w-auto"
                >
                  <Plus className="w-4 h-4" />
                  Add Item
                </button>
              )}
            </div>

            {errors.items && (
              <p className="text-xs text-red-600 mb-4">{errors.items}</p>
            )}

            <div className="overflow-x-auto -mx-5 sm:mx-0">
              <div className="min-w-full inline-block align-middle px-5 sm:px-0">
                <table className="w-full border border-gray-300 min-w-[1200px]">
                <thead>
                  <tr className="bg-gray-50">
                    {!isReadOnly && <th className="border border-gray-300 px-2 py-1 text-xs font-semibold text-gray-700 w-16">Actions</th>}
                    <th className="border border-gray-300 px-2 py-1 text-xs font-semibold text-gray-700 w-24">Product Code</th>
                    <th className="border border-gray-300 px-2 py-1 text-xs font-semibold text-gray-700 w-32">Product Name</th>
                    <th className="border border-gray-300 px-2 py-1 text-xs font-semibold text-gray-700 w-32">Description</th>
                    <th className="border border-gray-300 px-2 py-1 text-xs font-semibold text-gray-700 w-16">Qty</th>
                    <th className="border border-gray-300 px-2 py-1 text-xs font-semibold text-gray-700 w-16">Unit</th>
                    <th className="border border-gray-300 px-2 py-1 text-xs font-semibold text-gray-700 w-24">Batch #</th>
                    <th className="border border-gray-300 px-2 py-1 text-xs font-semibold text-gray-700 w-20">Expiry</th>
                  </tr>
                </thead>
                <tbody>
                  {form.items.map((item, index) => (
                    <tr key={index}>
                      {!isReadOnly && (
                        <td className="border border-gray-300 px-1 py-1">
                          <div className="flex flex-col gap-1">
                            <button
                              type="button"
                              onClick={() => moveItemUp(index)}
                              disabled={index === 0}
                              className="p-1 text-gray-500 hover:text-gray-700 disabled:opacity-30"
                              title="Move up"
                            >
                              <ChevronUp className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveItemDown(index)}
                              disabled={index === form.items.length - 1}
                              className="p-1 text-gray-500 hover:text-gray-700 disabled:opacity-30"
                              title="Move down"
                            >
                              <ChevronDown className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeItem(index)}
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
                          value={item.productCode}
                          onChange={(v) => updateItem(index, 'productCode', v)}
                          disabled={isReadOnly}
                          className="border-0 text-xs"
                          placeholder="PROD001"
                        />
                      </td>
                      <td className="border border-gray-300 px-2 py-1">
                        <TextInput
                          value={item.productName}
                          onChange={(v) => updateItem(index, 'productName', v)}
                          disabled={isReadOnly}
                          className="border-0 text-xs"
                          placeholder="Product name"
                        />
                      </td>
                      <td className="border border-gray-300 px-2 py-1">
                        <TextInput
                          value={item.description}
                          onChange={(v) => updateItem(index, 'description', v)}
                          disabled={isReadOnly}
                          className="border-0 text-xs"
                          placeholder="Description"
                        />
                      </td>
                      <td className="border border-gray-300 px-2 py-1">
                        <TextInput
                          value={item.quantity}
                          onChange={(v) => updateItem(index, 'quantity', Number(v) || 0)}
                          type="number"
                          disabled={isReadOnly}
                          className="border-0 text-xs"
                          placeholder="0"
                        />
                      </td>
                      <td className="border border-gray-300 px-2 py-1">
                        <select
                          value={item.unit}
                          onChange={(e) => updateItem(index, 'unit', e.target.value)}
                          disabled={isReadOnly}
                          className="w-full px-1 py-1 border-0 rounded text-xs bg-white disabled:bg-gray-50"
                        >
                          {PRODUCT_UNITS.map(unit => (
                            <option key={unit} value={unit}>{unit}</option>
                          ))}
                        </select>
                      </td>
                      <td className="border border-gray-300 px-2 py-1">
                        <TextInput
                          value={item.batchNumber}
                          onChange={(v) => updateItem(index, 'batchNumber', v)}
                          disabled={isReadOnly}
                          className="border-0 text-xs"
                          placeholder="BATCH001"
                        />
                      </td>
                      <td className="border border-gray-300 px-2 py-1">
                        <TextInput
                          value={item.expiryDate}
                          onChange={(v) => updateItem(index, 'expiryDate', v)}
                          type="date"
                          disabled={isReadOnly}
                          className="border-0 text-xs"
                        />
                      </td>
                    </tr>
                  ))}
                  
                  {/* Show message when no items */}
                  {form.items.length === 0 && (
                    <tr>
                      <td colSpan={isReadOnly ? 7 : 8} className="border border-gray-300 px-3 py-8 text-center text-gray-500">
                        {modalMode === 'view' 
                          ? 'No items in this delivery note'
                          : 'No items yet. Click "Add Item" to get started.'
                        }
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              </div>
            </div>
          </div>

          {/* Signatures and Notes */}
          <div className="rounded-lg border border-gray-200 p-5">
            <SectionTitle title="SIGNATURES & NOTES" />
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <FieldLabel>Delivered By</FieldLabel>
                <TextInput
                  value={form.deliveredBy}
                  onChange={(v) => setForm((s) => ({ ...s, deliveredBy: v }))}
                  placeholder="Driver/Delivery person name"
                  disabled={isReadOnly}
                />
              </div>

              <div>
                <FieldLabel>Received By</FieldLabel>
                <TextInput
                  value={form.receivedBy}
                  onChange={(v) => setForm((s) => ({ ...s, receivedBy: v }))}
                  placeholder="Customer/Recipient name"
                  disabled={isReadOnly}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <FieldLabel>Notes</FieldLabel>
                <textarea
                  value={form.notes}
                  onChange={(e) => setForm((s) => ({ ...s, notes: e.target.value }))}
                  placeholder="Customer notes..."
                  disabled={isReadOnly}
                  rows={3}
                  className="w-full px-2 py-1 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs bg-white disabled:bg-gray-50"
                />
              </div>

              <div>
                <FieldLabel>Internal Notes</FieldLabel>
                <textarea
                  value={form.internalNotes}
                  onChange={(e) => setForm((s) => ({ ...s, internalNotes: e.target.value }))}
                  placeholder="Internal notes (not visible to customer)..."
                  disabled={isReadOnly}
                  rows={3}
                  className="w-full px-2 py-1 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs bg-white disabled:bg-gray-50"
                />
              </div>
            </div>
          </div>
        </div>
      </ModalShell>
    </div>
  );
}