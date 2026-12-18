import { ArrowRight, Clock, X } from 'lucide-react';
import { STATUS_BADGE_STYLES, formatDateTime } from '../utils/formatters';

const HistoryModal = ({ isOpen, application, onClose }) => {
  if (!isOpen || !application) return null;

  const history = [...(application.statusHistory || [])].sort(
    (a, b) => new Date(a.changedAt) - new Date(b.changedAt)
  );

  const currentBadge =
    STATUS_BADGE_STYLES[application.status] || STATUS_BADGE_STYLES['On Hold'];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-modal-title"
    >
      <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2
              id="history-modal-title"
              className="text-lg font-semibold text-slate-900"
            >
              Status History
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              {application.companyName} — {application.jobRole}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close history modal"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-6 py-5">
          <div className="mb-5 flex items-center justify-between rounded-lg bg-slate-50 px-4 py-2.5">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Current Status
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${currentBadge.badge}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${currentBadge.dot}`} />
              {application.status}
            </span>
          </div>

          {history.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              No status history entries recorded yet.
            </p>
          ) : (
            <ol className="relative ml-3 space-y-6 border-l-2 border-slate-200 pl-6">
              {history.map((entry, index) => {
                const newStyle =
                  STATUS_BADGE_STYLES[entry.newStatus] ||
                  STATUS_BADGE_STYLES['On Hold'];
                const prevStyle = entry.previousStatus
                  ? STATUS_BADGE_STYLES[entry.previousStatus] ||
                    STATUS_BADGE_STYLES['On Hold']
                  : null;

                return (
                  <li
                    key={entry._id || `${entry.newStatus}-${entry.changedAt}-${index}`}
                    className="relative"
                  >
                    <span
                      className={`absolute -left-[31px] top-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-white shadow-xs ${newStyle.dot}`}
                    />

                    <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3.5">
                      <div className="flex flex-wrap items-center gap-2">
                        {entry.previousStatus && prevStyle ? (
                          <>
                            <span
                              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${prevStyle.badge}`}
                            >
                              {entry.previousStatus}
                            </span>
                            <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                            <span
                              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${newStyle.badge}`}
                            >
                              {entry.newStatus}
                            </span>
                          </>
                        ) : (
                          <>
                            <span
                              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${newStyle.badge}`}
                            >
                              {entry.newStatus}
                            </span>
                            <span className="text-xs font-medium text-slate-500">
                              Initial status
                            </span>
                          </>
                        )}
                      </div>

                      <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        <span>{formatDateTime(entry.changedAt)}</span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>

        <div className="flex justify-end border-t border-slate-100 px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default HistoryModal;
