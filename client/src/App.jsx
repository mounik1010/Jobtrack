import { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import Navbar from './components/Navbar';
import StatsCards from './components/StatsCards';
import SearchBar from './components/SearchBar';
import Filters from './components/Filters';
import ApplicationTable from './components/ApplicationTable';
import ApplicationModal from './components/ApplicationModal';
import HistoryModal from './components/HistoryModal';
import DeleteConfirmModal from './components/DeleteConfirmModal';
import {
  createApplication,
  deleteApplication,
  getApplications,
  getApplicationStats,
  updateApplication,
} from './services/api';
import {
  exportApplicationsToCsv,
  getNormalizedPackageValue,
} from './utils/formatters';

function App() {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    applied: 0,
    assessment: 0,
    interview: 0,
    offer: 0,
    rejected: 0,
    onHold: 0,
    byStatus: [],
  });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // Search, Filter, Sort state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Applications');
  const [sortOption, setSortOption] = useState('date_desc');

  // Modals state
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingApplication, setEditingApplication] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [historyApplication, setHistoryApplication] = useState(null);
  const [deletingApplication, setDeletingApplication] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Toast notification state
  const [toast, setToast] = useState(null);

  const showToast = useCallback((type, message) => {
    setToast({ type, message });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoadError('');
      const [appsData, statsData] = await Promise.all([
        getApplications(),
        getApplicationStats(),
      ]);
      setApplications(appsData);
      setStats(statsData);
    } catch (error) {
      setLoadError(
        error.message || 'Unable to load dashboard data from the server.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Combined search, status filter, and sorting
  const filteredApplications = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = applications.filter((app) => {
      const matchesStatus =
        statusFilter === 'All Applications' || app.status === statusFilter;

      const matchesSearch =
        !query ||
        app.companyName.toLowerCase().includes(query) ||
        app.jobRole.toLowerCase().includes(query);

      return matchesStatus && matchesSearch;
    });

    const sorted = [...filtered].sort((a, b) => {
      if (sortOption === 'date_desc' || sortOption === 'date_asc') {
        const direction = sortOption === 'date_asc' ? 1 : -1;
        const dateDiff = new Date(a.appliedDate) - new Date(b.appliedDate);
        if (dateDiff !== 0) return dateDiff * direction;
        return (new Date(a.createdAt) - new Date(b.createdAt)) * direction;
      }

      if (sortOption === 'package_desc' || sortOption === 'package_asc') {
        const direction = sortOption === 'package_asc' ? 1 : -1;
        const valA = getNormalizedPackageValue(a);
        const valB = getNormalizedPackageValue(b);

        if (valA === null && valB === null) return 0;
        if (valA === null) return 1; // Place unspecified packages at the end
        if (valB === null) return -1;

        return (valA - valB) * direction;
      }

      return 0;
    });

    return sorted;
  }, [applications, searchQuery, statusFilter, sortOption]);

  const handleOpenAddModal = () => {
    setEditingApplication(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (app) => {
    setEditingApplication(app);
    setIsFormModalOpen(true);
  };

  const handleCloseFormModal = () => {
    if (submitting) return;
    setIsFormModalOpen(false);
    setEditingApplication(null);
  };

  const handleSaveApplication = async (payload) => {
    setSubmitting(true);
    try {
      if (editingApplication) {
        await updateApplication(editingApplication._id, payload);
        showToast('success', 'Application updated successfully.');
      } else {
        await createApplication(payload);
        showToast('success', 'Application added successfully.');
      }
      setIsFormModalOpen(false);
      setEditingApplication(null);
      await fetchDashboardData();
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingApplication) return;
    setDeleting(true);
    try {
      await deleteApplication(deletingApplication._id);
      setDeletingApplication(null);
      showToast('success', 'Application deleted successfully.');
      await fetchDashboardData();
    } catch (error) {
      showToast('error', error.message || 'Failed to delete application.');
    } finally {
      setDeleting(false);
    }
  };

  const handleExportCsv = () => {
    if (applications.length === 0) {
      showToast('error', 'No applications available to export.');
      return;
    }
    exportApplicationsToCsv(applications);
    showToast(
      'success',
      `Exported ${applications.length} application${applications.length === 1 ? '' : 's'} to CSV.`
    );
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('All Applications');
    setSortOption('date_desc');
  };

  const hasActiveFilters =
    Boolean(searchQuery.trim()) || statusFilter !== 'All Applications';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar onAddClick={handleOpenAddModal} />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {toast && (
          <div
            role="status"
            className={`fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg ${
              toast.type === 'error'
                ? 'border-red-200 bg-red-50 text-red-800'
                : 'border-emerald-200 bg-emerald-50 text-emerald-800'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            )}
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="rounded p-0.5 opacity-70 hover:opacity-100 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {loadError && (
          <div
            role="alert"
            className="flex flex-col items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />
              <span>{loadError}</span>
            </div>
            <button
              type="button"
              onClick={fetchDashboardData}
              className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100 cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        <StatsCards stats={stats} loading={loading} />

        <section aria-label="Job applications management" className="space-y-4">
          <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Applications
                </h2>
                <p className="text-xs text-slate-500">
                  Showing {filteredApplications.length} of {applications.length}{' '}
                  application{applications.length === 1 ? '' : 's'}
                </p>
              </div>
              <SearchBar value={searchQuery} onChange={setSearchQuery} />
            </div>

            <div className="border-t border-slate-100 pt-3">
              <Filters
                statusFilter={statusFilter}
                onStatusFilterChange={setStatusFilter}
                sortOption={sortOption}
                onSortChange={setSortOption}
                onExportCsv={handleExportCsv}
                totalCount={applications.length}
              />
            </div>
          </div>

          <ApplicationTable
            applications={filteredApplications}
            totalApplications={applications.length}
            loading={loading}
            onEdit={handleOpenEditModal}
            onViewHistory={(app) => setHistoryApplication(app)}
            onDelete={(app) => setDeletingApplication(app)}
            onAddClick={handleOpenAddModal}
            onResetFilters={handleResetFilters}
            hasActiveFilters={hasActiveFilters}
          />
        </section>
      </main>

      <ApplicationModal
        isOpen={isFormModalOpen}
        onClose={handleCloseFormModal}
        onSubmit={handleSaveApplication}
        initialData={editingApplication}
        submitting={submitting}
      />

      <HistoryModal
        isOpen={Boolean(historyApplication)}
        application={historyApplication}
        onClose={() => setHistoryApplication(null)}
      />

      <DeleteConfirmModal
        isOpen={Boolean(deletingApplication)}
        application={deletingApplication}
        onCancel={() => setDeletingApplication(null)}
        onConfirm={handleConfirmDelete}
        deleting={deleting}
      />
    </div>
  );
}

export default App;
