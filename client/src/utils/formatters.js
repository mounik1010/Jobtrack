export const APPLICATION_STATUSES = [
  'Applied',
  'Assessment',
  'Interview',
  'Offer',
  'Rejected',
  'On Hold',
];

export const PACKAGE_TYPES = [
  'Annual (LPA)',
  'Monthly',
  'One-time',
  'Not specified',
];

export const STATUS_BADGE_STYLES = {
  Applied: {
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
    dot: 'bg-blue-500',
    chart: '#3b82f6',
  },
  Assessment: {
    badge: 'bg-purple-50 text-purple-700 border-purple-200',
    dot: 'bg-purple-500',
    chart: '#a855f7',
  },
  Interview: {
    badge: 'bg-orange-50 text-orange-700 border-orange-200',
    dot: 'bg-orange-500',
    chart: '#f97316',
  },
  Offer: {
    badge: 'bg-green-50 text-green-700 border-green-200',
    dot: 'bg-green-500',
    chart: '#22c55e',
  },
  Rejected: {
    badge: 'bg-red-50 text-red-700 border-red-200',
    dot: 'bg-red-500',
    chart: '#ef4444',
  },
  'On Hold': {
    badge: 'bg-slate-100 text-slate-700 border-slate-300',
    dot: 'bg-slate-500',
    chart: '#64748b',
  },
};

export const formatPackageINR = (amount, packageType) => {
  if (
    amount === null ||
    amount === undefined ||
    packageType === 'Not specified'
  ) {
    return 'Not specified';
  }

  const num = Number(amount);
  if (!Number.isFinite(num)) return 'Not specified';

  const formattedNum = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
  }).format(num);

  switch (packageType) {
    case 'Annual (LPA)':
      return `₹${formattedNum} LPA`;
    case 'Monthly':
      return `₹${formattedNum} / mo`;
    case 'One-time':
      return `₹${formattedNum} one-time`;
    default:
      return 'Not specified';
  }
};

export const getNormalizedPackageValue = (app) => {
  if (
    app.package === null ||
    app.package === undefined ||
    app.packageType === 'Not specified'
  ) {
    return null;
  }

  const num = Number(app.package);
  if (!Number.isFinite(num)) return null;

  switch (app.packageType) {
    case 'Annual (LPA)':
      return num * 100000;
    case 'Monthly':
      return num * 12;
    case 'One-time':
      return num;
    default:
      return null;
  }
};

export const formatDate = (dateValue) => {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
};

export const formatDateTime = (dateValue) => {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

export const toDateInputValue = (dateValue) => {
  const date = dateValue ? new Date(dateValue) : new Date();
  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString().split('T')[0];
  }
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const escapeCsvField = (value) => {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

export const exportApplicationsToCsv = (applications) => {
  const headers = [
    'Company Name',
    'Job Role',
    'Package (INR)',
    'Package Type',
    'Applied Date',
    'Current Status',
    'Job Link',
    'Notes',
  ];

  const rows = applications.map((app) => [
    escapeCsvField(app.companyName),
    escapeCsvField(app.jobRole),
    escapeCsvField(
      app.package !== null &&
        app.package !== undefined &&
        app.packageType !== 'Not specified'
        ? app.package
        : ''
    ),
    escapeCsvField(app.packageType || 'Not specified'),
    escapeCsvField(toDateInputValue(app.appliedDate)),
    escapeCsvField(app.status),
    escapeCsvField(app.jobLink || ''),
    escapeCsvField(app.notes || ''),
  ]);

  const csvContent = [
    headers.map(escapeCsvField).join(','),
    ...rows.map((row) => row.join(',')),
  ].join('\r\n');

  const blob = new Blob(['\uFEFF' + csvContent], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'jobtrack_applications.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
