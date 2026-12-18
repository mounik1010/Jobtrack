import { ArrowUpDown, Download } from 'lucide-react';
import { APPLICATION_STATUSES } from '../utils/formatters';

const FILTER_OPTIONS = ['All Applications', ...APPLICATION_STATUSES];

const Filters = ({
  statusFilter,
  onStatusFilterChange,
  sortOption,
  onSortChange,
  onExportCsv,
  totalCount,
}) => {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      {/* Status filter pills */}
      <div
        className="flex flex-wrap items-center gap-1.5"
        role="group"
        aria-label="Filter applications by status"
      >
        {FILTER_OPTIONS.map((status) => {
          const isActive = statusFilter === status;
          return (
            <button
              key={status}
              type="button"
              onClick={() => onStatusFilterChange(status)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer sm:text-sm ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {status}
            </button>
          );
        })}
      </div>

      {/* Sort + Export CSV */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative flex items-center">
          <ArrowUpDown className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
          <select
            value={sortOption}
            onChange={(e) => onSortChange(e.target.value)}
            aria-label="Sort applications"
            className="rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-8 text-sm text-slate-700 shadow-xs transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer"
          >
            <option value="date_desc">Applied Date: Newest First</option>
            <option value="date_asc">Applied Date: Oldest First</option>
            <option value="package_desc">Package: Highest to Lowest</option>
            <option value="package_asc">Package: Lowest to Highest</option>
          </select>
        </div>

        <button
          type="button"
          onClick={onExportCsv}
          title={
            totalCount === 0
              ? 'No applications to export'
              : 'Export all applications to CSV'
          }
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-xs transition-colors hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer"
        >
          <Download className="h-4 w-4 text-slate-500" />
          <span>Export CSV</span>
        </button>
      </div>
    </div>
  );
};

export default Filters;
