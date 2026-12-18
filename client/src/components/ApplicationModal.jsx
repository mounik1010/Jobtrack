import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  APPLICATION_STATUSES,
  PACKAGE_TYPES,
  toDateInputValue,
} from '../utils/formatters';

const INITIAL_FORM_STATE = {
  companyName: '',
  jobRole: '',
  package: '',
  packageType: 'Annual (LPA)',
  appliedDate: toDateInputValue(new Date()),
  jobLink: '',
  status: 'Applied',
  notes: '',
};

const ApplicationModal = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  submitting,
}) => {
  const [formData, setFormData] = useState(INITIAL_FORM_STATE);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  const isEditing = Boolean(initialData);

  useEffect(() => {
    if (!isOpen) return;

    if (initialData) {
      setFormData({
        companyName: initialData.companyName || '',
        jobRole: initialData.jobRole || '',
        package:
          initialData.package !== null && initialData.package !== undefined
            ? String(initialData.package)
            : '',
        packageType: initialData.packageType || 'Not specified',
        appliedDate: toDateInputValue(initialData.appliedDate),
        jobLink: initialData.jobLink || '',
        status: initialData.status || 'Applied',
        notes: initialData.notes || '',
      });
    } else {
      setFormData({
        ...INITIAL_FORM_STATE,
        appliedDate: toDateInputValue(new Date()),
      });
    }

    setErrors({});
    setServerError('');
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const isPackageDisabled = formData.packageType === 'Not specified';

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      const next = { ...prev, [name]: value };
      if (name === 'packageType' && value === 'Not specified') {
        next.package = '';
      }
      return next;
    });

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (name === 'packageType' && errors.package) {
      setErrors((prev) => ({ ...prev, package: '' }));
    }
    if (serverError) {
      setServerError('');
    }
  };

  const validate = () => {
    const nextErrors = {};

    if (!formData.companyName.trim()) {
      nextErrors.companyName = 'Company name is required';
    } else if (formData.companyName.trim().length > 120) {
      nextErrors.companyName = 'Company name cannot exceed 120 characters';
    }

    if (!formData.jobRole.trim()) {
      nextErrors.jobRole = 'Job role is required';
    } else if (formData.jobRole.trim().length > 120) {
      nextErrors.jobRole = 'Job role cannot exceed 120 characters';
    }

    if (formData.packageType !== 'Not specified') {
      if (formData.package === '' || formData.package === null) {
        nextErrors.package =
          'Enter a package amount or select "Not specified"';
      } else {
        const numeric = Number(formData.package);
        if (!Number.isFinite(numeric) || numeric < 0) {
          nextErrors.package = 'Package must be a valid non-negative number';
        }
      }
    }

    if (!formData.appliedDate) {
      nextErrors.appliedDate = 'Applied date is required';
    }

    if (formData.jobLink.trim()) {
      try {
        const parsed = new URL(formData.jobLink.trim());
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          nextErrors.jobLink = 'Job link must start with http:// or https://';
        }
      } catch {
        nextErrors.jobLink =
          'Enter a valid URL (e.g. https://careers.example.com/job)';
      }
    }

    if (formData.notes.length > 2000) {
      nextErrors.notes = 'Notes cannot exceed 2000 characters';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      companyName: formData.companyName.trim(),
      jobRole: formData.jobRole.trim(),
      packageType: formData.packageType,
      package:
        formData.packageType === 'Not specified'
          ? null
          : Number(formData.package),
      appliedDate: formData.appliedDate,
      jobLink: formData.jobLink.trim(),
      status: formData.status,
      notes: formData.notes.trim(),
    };

    try {
      await onSubmit(payload);
    } catch (error) {
      setServerError(error.message || 'Failed to save application');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="application-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2
              id="application-modal-title"
              className="text-lg font-semibold text-slate-900"
            >
              {isEditing ? 'Edit Application' : 'Add Job Application'}
            </h2>
            <p className="text-xs text-slate-500">
              {isEditing
                ? 'Update application details or advance its current stage.'
                : 'Record a new opportunity in your job search tracker.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 px-6 py-5">
          {serverError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
            >
              {serverError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="companyName"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Company Name <span className="text-red-500">*</span>
              </label>
              <input
                id="companyName"
                name="companyName"
                type="text"
                value={formData.companyName}
                onChange={handleChange}
                placeholder="e.g. Google"
                className={`w-full rounded-lg border px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 ${
                  errors.companyName
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                    : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20'
                }`}
              />
              {errors.companyName && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.companyName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="jobRole"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Job Role <span className="text-red-500">*</span>
              </label>
              <input
                id="jobRole"
                name="jobRole"
                type="text"
                value={formData.jobRole}
                onChange={handleChange}
                placeholder="e.g. Software Engineer Intern"
                className={`w-full rounded-lg border px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 ${
                  errors.jobRole
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                    : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20'
                }`}
              />
              {errors.jobRole && (
                <p className="mt-1 text-xs text-red-600">{errors.jobRole}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="packageType"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Package Type
              </label>
              <select
                id="packageType"
                name="packageType"
                value={formData.packageType}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {PACKAGE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="package"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Package (INR ₹)
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                  ₹
                </span>
                <input
                  id="package"
                  name="package"
                  type="number"
                  min="0"
                  step="any"
                  disabled={isPackageDisabled}
                  value={formData.package}
                  onChange={handleChange}
                  placeholder={
                    isPackageDisabled
                      ? 'Not specified'
                      : formData.packageType === 'Annual (LPA)'
                        ? 'e.g. 12'
                        : 'e.g. 50000'
                  }
                  className={`w-full rounded-lg border py-2 pl-7 pr-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 ${
                    errors.package
                      ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                      : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20'
                  }`}
                />
              </div>
              {errors.package && (
                <p className="mt-1 text-xs text-red-600">{errors.package}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="appliedDate"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Applied Date <span className="text-red-500">*</span>
              </label>
              <input
                id="appliedDate"
                name="appliedDate"
                type="date"
                value={formData.appliedDate}
                onChange={handleChange}
                className={`w-full rounded-lg border px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                  errors.appliedDate
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                    : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20'
                }`}
              />
              {errors.appliedDate && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.appliedDate}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="status"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Current Status
              </label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {APPLICATION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="jobLink"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Job Link <span className="text-xs font-normal text-slate-400">(Optional)</span>
            </label>
            <input
              id="jobLink"
              name="jobLink"
              type="url"
              value={formData.jobLink}
              onChange={handleChange}
              placeholder="https://careers.company.com/jobs/123"
              className={`w-full rounded-lg border px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 ${
                errors.jobLink
                  ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                  : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20'
              }`}
            />
            {errors.jobLink && (
              <p className="mt-1 text-xs text-red-600">{errors.jobLink}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="notes"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Notes <span className="text-xs font-normal text-slate-400">(Optional)</span>
            </label>
            <textarea
              id="notes"
              name="notes"
              rows={3}
              value={formData.notes}
              onChange={handleChange}
              placeholder="Referral contact, interview rounds, or prep notes..."
              className={`w-full rounded-lg border px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 ${
                errors.notes
                  ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                  : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20'
              }`}
            />
            {errors.notes && (
              <p className="mt-1 text-xs text-red-600">{errors.notes}</p>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? 'Saving...'
                : isEditing
                  ? 'Save Changes'
                  : 'Save Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ApplicationModal;
