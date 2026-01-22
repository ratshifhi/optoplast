'use client';

import { useState, useEffect } from 'react';
import { Users, Plus, Mail, Trash2, Edit, RefreshCw, UserX } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useSession } from 'next-auth/react';
import { getUserRole, canManageUsers, canCreateRole } from '@/lib/auth-utils';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'manager' | 'user';
  status: 'active' | 'pending' | 'suspended';
  createdAt: Date;
  updatedAt: Date;
  lastLogin?: Date;
}

export default function UserManagementPage() {
  const { data: session } = useSession();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);

  // Get current user role
  const currentUserRole = getUserRole(session);

  // Check permissions
  const canManage = canManageUsers(currentUserRole);

  // Form state
  const [formData, setFormData] = useState({
    email: '',
    name: '',
    role: 'user' as 'admin' | 'manager' | 'user',
    sendInvite: true,
  });

  // Redirect if user doesn't have permission
  useEffect(() => {
    if (session && !canManage) {
      window.location.href = '/dashboard/form-submission';
      return;
    }
  }, [session, canManage]);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/users');
      if (!response.ok) throw new Error('Failed to load users');
      const data = await response.json();
      setUsers(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Check if user can create this role
    if (!canCreateRole(currentUserRole, formData.role)) {
      setError('You do not have permission to create users with this role');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to create user');
      }

      await loadUsers();
      setShowModal(false);
      setFormData({ email: '', name: '', role: 'user', sendInvite: true });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResendInvite = async (userId: string) => {
    try {
      const response = await fetch(`/api/users/${userId}/resend-invite`, {
        method: 'POST',
      });

      if (!response.ok) throw new Error('Failed to resend invite');
      
      alert('Invite sent successfully!');
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleActivateUser = async (userId: string) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/users/${userId}/activate`, {
        method: 'POST',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to activate user');
      }

      // Show temporary password in a copyable format
      if (data.tempPassword) {
        const copyPassword = () => {
          navigator.clipboard.writeText(data.tempPassword);
          alert('Password copied to clipboard!');
        };

        const message = `User activated successfully!\n\nTemporary Password: ${data.tempPassword}\n\nClick OK to copy password to clipboard.`;
        if (confirm(message)) {
          copyPassword();
        }
      }

      await loadUsers();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSuspendUser = async (userId: string) => {
    if (!confirm('Are you sure you want to suspend this user?')) return;

    try {
      setLoading(true);
      const response = await fetch(`/api/users/${userId}/suspend`, {
        method: 'POST',
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to suspend user');
      }

      await loadUsers();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return;

    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete user');
      
      await loadUsers();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setIsEditMode(true);
    setFormData({
      email: user.email,
      name: user.name,
      role: user.role,
      sendInvite: false, // Don't send invite when editing
    });
    setShowModal(true);
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    setLoading(true);
    setError('');

    try {
      const updateData = {
        name: formData.name,
        role: formData.role,
      };

      const response = await fetch(`/api/users/${editingUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to update user');
      }

      await loadUsers();
      setShowModal(false);
      setIsEditMode(false);
      setEditingUser(null);
      setFormData({ email: '', name: '', role: 'user', sendInvite: true });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setIsEditMode(false);
    setEditingUser(null);
    setFormData({ email: '', name: '', role: 'user', sendInvite: true });
    setError('');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
          <p className="text-sm text-gray-500 mt-1">Manage users and send invitations</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus className="w-5 h-5" />
          Invite User
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Name</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Email</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Role</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Status</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Last Login</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 text-sm text-gray-900">{user.name}</td>
                  <td className="py-3 px-4 text-sm text-gray-900">{user.email}</td>
                  <td className="py-3 px-4">
                    <span className="text-sm px-2 py-1 rounded bg-blue-100 text-blue-700 capitalize">
                      {user.role}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`text-sm px-2 py-1 rounded capitalize ${
                        user.status === 'active'
                          ? 'bg-green-100 text-green-700'
                          : user.status === 'pending'
                          ? 'bg-yellow-100 text-yellow-700'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {user.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-900">
                    {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : '—'}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      {user.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleResendInvite(user.id)}
                            className="text-blue-600 hover:text-blue-700"
                            title="Resend invite"
                          >
                            <RefreshCw className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleActivateUser(user.id)}
                            className="text-green-600 hover:text-green-700"
                            title="Activate with temp password"
                          >
                            <Mail className="w-4 h-4" />
                          </button>
                        </>
                      )}
                      {/* Edit button - available for all users */}
                      <button
                        onClick={() => handleEditUser(user)}
                        className="text-blue-600 hover:text-blue-700"
                        title="Edit user"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      {/* Suspend button */}
                      {user.status === 'active' && (
                        <button
                          onClick={() => handleSuspendUser(user.id)}
                          className="text-orange-600 hover:text-orange-700"
                          title="Suspend user"
                        >
                          <UserX className="w-4 h-4" />
                        </button>
                      )}
                      {user.status === 'suspended' && (
                        <button
                          onClick={() => handleActivateUser(user.id)}
                          className="text-green-600 hover:text-green-700"
                          title="Reactivate user"
                        >
                          <Mail className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteUser(user.id)}
                        className="text-red-600 hover:text-red-700"
                        title="Delete user"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create/Edit User Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">
              {isEditMode ? 'Edit User' : 'Invite New User'}
            </h2>
            <form onSubmit={isEditMode ? handleUpdateUser : handleCreateUser} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  disabled={isEditMode} // Disable email editing in edit mode
                  className={isEditMode ? 'bg-gray-100' : ''}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <Input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value as any })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg"
                >
                  <option value="user">User</option>
                  {canCreateRole(currentUserRole, 'manager') && (
                    <option value="manager">Manager</option>
                  )}
                  {canCreateRole(currentUserRole, 'admin') && (
                    <option value="admin">Admin</option>
                  )}
                </select>
              </div>
              {!isEditMode && (
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.sendInvite}
                    onChange={(e) => setFormData({ ...formData, sendInvite: e.target.checked })}
                    id="sendInvite"
                  />
                  <label htmlFor="sendInvite" className="text-sm text-gray-700">
                    Send invitation email
                  </label>
                </div>
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="flex-1 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading 
                    ? (isEditMode ? 'Updating...' : 'Creating...') 
                    : (isEditMode ? 'Update User' : 'Create User')
                  }
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
