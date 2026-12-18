import {
  Briefcase,
  ExternalLink,
  History,
  Pencil,
  Trash2,
} from 'lucide-react';
import {
  STATUS_BADGE_STYLES,
  formatDate,
  formatPackageINR,
} from '../utils/formatters';

const ApplicationTable = ({
  applications,
  totalApplications,
  loading,
  onEdit,
  onViewHistory,
  onDelete,
  onAddClick,
  onResetFilters,
  hasActiveFilters,
}) => {
  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-xs">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
        <p className="mt-3 text-sm text-slate-500">
          Loading your job applications...
        </p>
      </div>
    );
  }

  if (totalApplications === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
          <Briefcase className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-base font-semibold text-slate-900">
          No job applications yet
        </h3>
        <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
          Start tracking your applications, interviews, and offers in one
          organized place.
        </p>
        <button
          type="button"
          onClick={onAddClick}
          className="mt-5 inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700 cursor-pointer"
        >
          + Add Your First Application
        </button>
      </div>
    );
  }

  if (applications.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center shadow-xs">
        <h3 className="text-base font-semibold text-slate-900">
          No matching applications
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Try adjusting your search query or status filter.
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-4 inline-flex items-center rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Reset Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left">
          <thead className="bg-slate-50/80">
            <tr>
              <th
                scope="col"
                className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500"
              >
                Company
              </th>
              <th
                scope="col"
                className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500"
              >
                Job Role
              </th>
              <th
                scope="col"
                className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500"
              >
                Package
              </th>
              <th
                scope="col"
                className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500"
              >
                Applied Date
              </th>
              <th
                scope="col"
                className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500"
              >
                Status
              </th>
              <th
                scope="col"
                className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-500"
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {applications.map((app) => {
              const badgeStyle =
                STATUS_BADGE_STYLES[app.status] ||
                STATUS_BADGE_STYLES['On Hold'];

              return (
                <tr
                  key={app._id}
                  className="transition-colors hover:bg-slate-50/70"
                >
                  <td className="whitespace-nowrap px-5 py-4">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-slate-900">
                        {app.companyName}
                      </span>
                      {app.jobLink && (
                        <a
                          href={app.jobLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Open job posting"
                          aria-label={`Open job posting for ${app.companyName}`}
                          className="rounded p-0.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-indigo-600"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <div className="text-sm text-slate-700">{app.jobRole}</div>
                    {app.notes && (
                      <p
                        title={app.notes}
                        className="mt-0.5 max-w-xs truncate text-xs text-slate-400"
                      >
                        {app.notes}
                      </p>
                    )}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-700">
                    {formatPackageINR(app.package, app.packageType)}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">
                    {formatDate(app.appliedDate)}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${badgeStyle.badge}`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${badgeStyle.dot}`}
                      />
                      {app.status}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(app)}
                        title="Edit application"
                        aria-label={`Edit ${app.companyName} ${app.jobRole}`}
                        className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Edit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onViewHistory(app)}
                        title="View status history"
                        aria-label={`View status history for ${app.companyName}`}
                        className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-indigo-600 transition-colors hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer"
                      >
                        <History className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">History</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onDelete(app)}
                        title="Delete application"
                        aria-label={`Delete ${app.companyName} ${app.jobRole}`}
                        className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ApplicationTable;
