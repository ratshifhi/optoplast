'use client';

import { useState, useEffect } from 'react';
import { FileText, Download, Calendar, Filter } from 'lucide-react';
import { formSubmissionService } from '@/lib/data-service';
import type { FormSubmission } from '@/lib/data-service';
import {
  exportReport,
  getDateRangeForPeriod,
  filterSubmissionsByDateRange,
  type ReportPeriod,
  type ReportFormat,
} from '@/lib/report-service';
import { Input } from '@/components/ui/input';
import { useSession } from 'next-auth/react';
import { getUserRole, canAccessReports } from '@/lib/auth-utils';

export default function ReportsPage() {
  const { data: session } = useSession();
  const [submissions, setSubmissions] = useState<FormSubmission[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get current user role
  const currentUserRole = getUserRole(session);

  // Check permissions
  const canAccess = canAccessReports(currentUserRole);

  // Redirect if user doesn't have permission
  useEffect(() => {
    if (session && !canAccess) {
      window.location.href = '/dashboard/form-submission';
      return;
    }
  }, [session, canAccess]);

  // Report filters
  const [period, setPeriod] = useState<ReportPeriod>('daily');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [useCustomRange, setUseCustomRange] = useState(false);

  // Load data
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await formSubmissionService.getAll();
      setSubmissions(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Get current date range
  const getCurrentDateRange = () => {
    if (useCustomRange && customStartDate && customEndDate) {
      return { startDate: customStartDate, endDate: customEndDate };
    }
    return getDateRangeForPeriod(period);
  };

  // Get filtered submissions for preview
  const getFilteredSubmissions = () => {
    const { startDate, endDate } = getCurrentDateRange();
    return filterSubmissionsByDateRange(submissions, startDate, endDate);
  };

  const filteredSubmissions = getFilteredSubmissions();

  // Handle export
  const handleExport = (format: ReportFormat) => {
    try {
      const { startDate, endDate } = getCurrentDateRange();
      exportReport(submissions, period, format, startDate, endDate);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export report');
      console.error('Error exporting report:', err);
    }
  };

  // Calculate statistics
  const stats = {
    total: filteredSubmissions.length,
    active: filteredSubmissions.filter(s => s.status === 'Active').length,
    inactive: filteredSubmissions.filter(s => s.status === 'Inactive').length,
    totalGoodQty: filteredSubmissions.reduce((sum, s) => {
      return sum + s.timeSlots.reduce((slotSum, slot) => {
        return slotSum + (parseFloat(slot.goodQty) || 0);
      }, 0);
    }, 0),
    totalRejects: filteredSubmissions.reduce((sum, s) => {
      return sum + s.timeSlots.reduce((slotSum, slot) => {
        return slotSum + (parseFloat(slot.rejectsQty) || 0);
      }, 0);
    }, 0),
  };

  const overallRejectRate = stats.totalGoodQty + stats.totalRejects > 0
    ? ((stats.totalRejects / (stats.totalGoodQty + stats.totalRejects)) * 100).toFixed(2)
    : '0.00';

  const { startDate, endDate } = getCurrentDateRange();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Production Reports</h1>
          <p className="text-sm text-gray-500 mt-1">Generate and download production reports</p>
        </div>
        <FileText className="w-8 h-8 text-blue-600" />
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {/* Report Configuration */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Filter className="w-5 h-5" />
          Report Configuration
        </h2>

        <div className="space-y-4">
          {/* Period Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Report Period
            </label>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setPeriod('daily');
                  setUseCustomRange(false);
                }}
                className={`px-4 py-2 rounded-lg border transition-colors ${
                  period === 'daily' && !useCustomRange
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                }`}
              >
                Daily
              </button>
              <button
                onClick={() => {
                  setPeriod('weekly');
                  setUseCustomRange(false);
                }}
                className={`px-4 py-2 rounded-lg border transition-colors ${
                  period === 'weekly' && !useCustomRange
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                }`}
              >
                Weekly
              </button>
              <button
                onClick={() => {
                  setPeriod('monthly');
                  setUseCustomRange(false);
                }}
                className={`px-4 py-2 rounded-lg border transition-colors ${
                  period === 'monthly' && !useCustomRange
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setUseCustomRange(true)}
                className={`px-4 py-2 rounded-lg border transition-colors ${
                  useCustomRange
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                }`}
              >
                Custom Range
              </button>
            </div>
          </div>

          {/* Custom Date Range */}
          {useCustomRange && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Start Date
                </label>
                <Input
                  type="date"
                  value={customStartDate}
                  onChange={(e) => setCustomStartDate(e.target.value)}
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  End Date
                </label>
                <Input
                  type="date"
                  value={customEndDate}
                  onChange={(e) => setCustomEndDate(e.target.value)}
                  className="w-full"
                />
              </div>
            </div>
          )}

          {/* Date Range Display */}
          <div className="flex items-center gap-2 text-sm text-gray-600 bg-blue-50 p-3 rounded-lg">
            <Calendar className="w-4 h-4" />
            <span>
              Report Range: <strong>{new Date(startDate).toLocaleDateString()}</strong> to{' '}
              <strong>{new Date(endDate).toLocaleDateString()}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Statistics Preview */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Report Preview</h2>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="bg-blue-50 rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-1">Total Submissions</p>
            <p className="text-2xl font-bold text-blue-600">{stats.total}</p>
          </div>
          <div className="bg-green-50 rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-1">Active</p>
            <p className="text-2xl font-bold text-green-600">{stats.active}</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-1">Inactive</p>
            <p className="text-2xl font-bold text-gray-600">{stats.inactive}</p>
          </div>
          <div className="bg-emerald-50 rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-1">Good Qty</p>
            <p className="text-2xl font-bold text-emerald-600">{stats.totalGoodQty.toLocaleString()}</p>
          </div>
          <div className="bg-red-50 rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-1">Rejects</p>
            <p className="text-2xl font-bold text-red-600">{stats.totalRejects.toLocaleString()}</p>
          </div>
          <div className="bg-orange-50 rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-1">Reject Rate</p>
            <p className="text-2xl font-bold text-orange-600">{overallRejectRate}%</p>
          </div>
        </div>
      </div>

      {/* Export Options */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Download className="w-5 h-5" />
          Download Report
        </h2>

        <div className="flex gap-4">
          <button
            onClick={() => handleExport('excel')}
            disabled={loading || filteredSubmissions.length === 0}
            className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download className="w-5 h-5" />
            Download Excel
          </button>
          <button
            onClick={() => handleExport('pdf')}
            disabled={loading || filteredSubmissions.length === 0}
            className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download className="w-5 h-5" />
            Download PDF
          </button>
        </div>

        {filteredSubmissions.length === 0 && (
          <p className="text-sm text-gray-500 mt-3">
            No data available for the selected period. Please adjust your date range.
          </p>
        )}
      </div>

      {/* Recent Submissions Preview */}
      {filteredSubmissions.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Recent Submissions ({filteredSubmissions.length})
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Date</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Machine</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Work Item</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Employee</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredSubmissions.slice(0, 10).map((s) => (
                  <tr key={s.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-sm text-gray-900">
                      {new Date(s.date).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-900">{s.machineNumber}</td>
                    <td className="py-3 px-4 text-sm text-gray-900">{s.workItem}</td>
                    <td className="py-3 px-4 text-sm text-gray-900">{s.employeeNumber}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-sm px-3 py-1 rounded-full ${
                          s.status === 'Active'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {s.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredSubmissions.length > 10 && (
            <p className="text-sm text-gray-500 mt-3 text-center">
              Showing 10 of {filteredSubmissions.length} submissions. Download the full report to see all data.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
